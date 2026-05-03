use anchor_lang::prelude::*;

declare_id!("GkZ8KoggYpx9dsCWD4FdFWb9Fj5WTCambzXL8oBxGpCe");
const MAX_DEADLINE_WINDOW_SECS: i64 = 60 * 60 * 24 * 30; // 30 dias
const DEADLINE_GRACE_WINDOW_SECS: i64 = 300; // 5 minutos
const DISPUTE_BOND_LAMPORTS: u64 = 50_000; // anti-spam baseline (~0.00005 SOL)
const TECNICO_PAYOUT_BPS: u64 = 9_700; // 97%
const COMMUNITY_POOL_BPS: u64 = 200; // 2%
const PLATFORM_FEE_BPS: u64 = 100; // 1%
const MAX_ALLOWANCE_AUTONOMO: u64 = 200; // maximo permitido para contrataciones automaticas (USDC demo)
const MAX_NOMBRE_LEN: usize = 64;
const MAX_DESCRIPCION_LEN: usize = 240;
const MAX_ESPECIALIDAD_LEN: usize = 64;

fn transfer_lamports_from_servicio(
    from: &AccountInfo,
    to: &AccountInfo,
    amount: u64,
) -> Result<()> {
    if amount == 0 {
        return Ok(());
    }
    let mut from_lamports = from.try_borrow_mut_lamports()?;
    let mut to_lamports = to.try_borrow_mut_lamports()?;
    require!(**from_lamports >= amount, ErrorCode::FondosInsuficientes);
    **from_lamports = from_lamports.saturating_sub(amount);
    **to_lamports = to_lamports.saturating_add(amount);
    Ok(())
}

#[program]
pub mod ayudantech {
    use super::*;

    pub fn crear_servicio(
        ctx: Context<CrearServicio>,
        id_servicio: u64,
        monto_estimado: u64,
        tecnico: Pubkey,
        deadline_ts: i64,
        id_categoria: u32,
    ) -> Result<()> {
        let now = Clock::get()?.unix_timestamp;
        require!(monto_estimado > 0, ErrorCode::MontoInvalido);
        require!(tecnico != Pubkey::default(), ErrorCode::DireccionInvalida);
        require!(ctx.accounts.resolver.key() != Pubkey::default(), ErrorCode::DireccionInvalida);
        require_keys_neq!(ctx.accounts.resolver.key(), tecnico, ErrorCode::DireccionInvalida);
        require_keys_neq!(ctx.accounts.cliente.key(), tecnico, ErrorCode::DireccionInvalida);
        if ctx.accounts.resolver.key() != ctx.accounts.cliente.key() {
            // Contratacion automatica por agente: limitar gasto por trabajo.
            require!(
                monto_estimado <= MAX_ALLOWANCE_AUTONOMO,
                ErrorCode::MaxAllowanceExcedido
            );
        }
        require!(deadline_ts > now, ErrorCode::DeadlineInvalido);
        require!(
            deadline_ts - now <= MAX_DEADLINE_WINDOW_SECS,
            ErrorCode::DeadlineExcedeMaximo
        );

        let cpi_accounts = anchor_lang::system_program::Transfer {
            from: ctx.accounts.cliente.to_account_info(),
            to: ctx.accounts.servicio.to_account_info(),
        };
        let cpi_ctx = CpiContext::new(ctx.accounts.system_program.key(), cpi_accounts);
        anchor_lang::system_program::transfer(cpi_ctx, monto_estimado)?;

        let servicio = &mut ctx.accounts.servicio;
        servicio.cliente = ctx.accounts.cliente.key();
        servicio.tecnico = tecnico;
        servicio.resolver = ctx.accounts.resolver.key();
        servicio.monto = monto_estimado;
        servicio.comision = 0;
        servicio.estado = EstadoServicio::PendienteAceptacion as u8;
        servicio.id_categoria = id_categoria;
        servicio.id_servicio = id_servicio;
        servicio.bump = ctx.bumps.servicio;
        servicio.created_at = now;
        servicio.deadline_ts = deadline_ts;
        servicio.fecha_limite = deadline_ts;
        servicio.agent_id = ctx.accounts.resolver.key();
        servicio.verification_method = if ctx.accounts.resolver.key() != ctx.accounts.cliente.key() {
            VerificationMethod::ClienteOOraculo as u8
        } else {
            VerificationMethod::ClienteFirma as u8
        };
        servicio.disputed = false;
        servicio.dispute_bond = 0;
        Ok(())
    }

    pub fn crear_o_actualizar_perfil(
        ctx: Context<CrearOActualizarPerfil>,
        nombre: String,
        descripcion: String,
        especialidad: String,
        tarifa: u64,
        user_type: TipoUsuario,
    ) -> Result<()> {
        require!(!nombre.trim().is_empty(), ErrorCode::PerfilInvalido);
        require!(nombre.len() <= MAX_NOMBRE_LEN, ErrorCode::PerfilInvalido);
        require!(descripcion.len() <= MAX_DESCRIPCION_LEN, ErrorCode::PerfilInvalido);
        require!(especialidad.len() <= MAX_ESPECIALIDAD_LEN, ErrorCode::PerfilInvalido);

        if user_type == TipoUsuario::Tecnico || user_type == TipoUsuario::Ambos {
            require!(tarifa > 0, ErrorCode::TarifaInvalida);
        }

        let perfil = &mut ctx.accounts.perfil_usuario;
        perfil.user = ctx.accounts.user.key();
        perfil.nombre = nombre;
        perfil.descripcion = descripcion;
        perfil.especialidad = especialidad;
        perfil.tarifa = tarifa;
        perfil.user_type = user_type;
        perfil.bump = ctx.bumps.perfil_usuario;
        Ok(())
    }

    pub fn aceptar_servicio(ctx: Context<AceptarServicio>) -> Result<()> {
        let servicio = &mut ctx.accounts.servicio;
        require_keys_eq!(servicio.tecnico, ctx.accounts.tecnico.key(), ErrorCode::TecnicoNoCoincide);
        require!(
            servicio.estado == EstadoServicio::PendienteAceptacion as u8,
            ErrorCode::EstadoInvalido
        );
        require!(!servicio.disputed, ErrorCode::ServicioEnDisputa);
        servicio.estado = EstadoServicio::EnProceso as u8;
        Ok(())
    }

    pub fn finalizar_y_pagar(ctx: Context<FinalizarYPay>) -> Result<()> {
        require_keys_eq!(
            ctx.accounts.cliente.key(),
            ctx.accounts.servicio.cliente,
            ErrorCode::ActorNoAutorizado
        );
        let servicio = &ctx.accounts.servicio;
        require!(
            servicio.estado == EstadoServicio::EnProceso as u8,
            ErrorCode::EstadoInvalido
        );
        require!(!servicio.disputed, ErrorCode::ServicioEnDisputa);

        transfer_lamports_from_servicio(
            &ctx.accounts.servicio.to_account_info(),
            &ctx.accounts.tecnico.to_account_info(),
            ((servicio.monto as u128) * (TECNICO_PAYOUT_BPS as u128) / 10_000u128) as u64,
        )?;
        transfer_lamports_from_servicio(
            &ctx.accounts.servicio.to_account_info(),
            &ctx.accounts.community_pool.to_account_info(),
            ((servicio.monto as u128) * (COMMUNITY_POOL_BPS as u128) / 10_000u128) as u64,
        )?;
        transfer_lamports_from_servicio(
            &ctx.accounts.servicio.to_account_info(),
            &ctx.accounts.platform_treasury.to_account_info(),
            ((servicio.monto as u128) * (PLATFORM_FEE_BPS as u128) / 10_000u128) as u64,
        )?;
        let servicio = &mut ctx.accounts.servicio;
        servicio.estado = EstadoServicio::Finalizado as u8;
        servicio.disputed = false;
        servicio.verification_method = VerificationMethod::ClienteFirma as u8;
        Ok(())
    }

    pub fn liberar_pago(ctx: Context<FinalizarYPay>) -> Result<()> {
        // Alias explicito para dejar clara la autoridad de liberacion:
        // solo el cliente firmante puede liberar los fondos del escrow.
        finalizar_y_pagar(ctx)
    }

    pub fn liberar_pago_con_oraculo(ctx: Context<LiberarPagoConOraculo>) -> Result<()> {
        let servicio = &ctx.accounts.servicio;
        require!(
            servicio.estado == EstadoServicio::EnProceso as u8,
            ErrorCode::EstadoInvalido
        );
        require!(!servicio.disputed, ErrorCode::ServicioEnDisputa);
        // Ruta oracle habilitada solo para trabajos originados por agente.
        require!(
            servicio.agent_id != servicio.cliente,
            ErrorCode::MetodoVerificacionInvalido
        );
        require!(
            servicio.verification_method == VerificationMethod::ClienteOOraculo as u8,
            ErrorCode::MetodoVerificacionInvalido
        );

        transfer_lamports_from_servicio(
            &ctx.accounts.servicio.to_account_info(),
            &ctx.accounts.tecnico.to_account_info(),
            ((servicio.monto as u128) * (TECNICO_PAYOUT_BPS as u128) / 10_000u128) as u64,
        )?;
        transfer_lamports_from_servicio(
            &ctx.accounts.servicio.to_account_info(),
            &ctx.accounts.community_pool.to_account_info(),
            ((servicio.monto as u128) * (COMMUNITY_POOL_BPS as u128) / 10_000u128) as u64,
        )?;
        transfer_lamports_from_servicio(
            &ctx.accounts.servicio.to_account_info(),
            &ctx.accounts.platform_treasury.to_account_info(),
            ((servicio.monto as u128) * (PLATFORM_FEE_BPS as u128) / 10_000u128) as u64,
        )?;

        let servicio = &mut ctx.accounts.servicio;
        servicio.estado = EstadoServicio::Finalizado as u8;
        servicio.disputed = false;
        servicio.dispute_bond = 0;
        servicio.verification_method = VerificationMethod::OraculoIA as u8;
        Ok(())
    }

    pub fn raise_dispute(ctx: Context<RaiseDispute>) -> Result<()> {
        let servicio = &ctx.accounts.servicio;
        require!(
            servicio.estado == EstadoServicio::EnProceso as u8,
            ErrorCode::EstadoInvalido
        );
        require!(!servicio.disputed, ErrorCode::ServicioEnDisputa);
        require!(
            ctx.accounts.actor.key() == servicio.cliente || ctx.accounts.actor.key() == servicio.tecnico,
            ErrorCode::ActorNoAutorizado
        );
        require!(servicio.dispute_bond == 0, ErrorCode::BondInvalido);

        let bond_accounts = anchor_lang::system_program::Transfer {
            from: ctx.accounts.actor.to_account_info(),
            to: ctx.accounts.servicio.to_account_info(),
        };
        let bond_ctx = CpiContext::new(ctx.accounts.system_program.key(), bond_accounts);
        anchor_lang::system_program::transfer(bond_ctx, DISPUTE_BOND_LAMPORTS)?;

        let servicio = &mut ctx.accounts.servicio;
        servicio.disputed = true;
        servicio.estado = EstadoServicio::UnderReview as u8;
        servicio.dispute_bond = DISPUTE_BOND_LAMPORTS;
        emit!(DisputeRaised {
            servicio: servicio.key(),
            cliente: servicio.cliente,
            tecnico: servicio.tecnico,
            actor: ctx.accounts.actor.key(),
            monto: servicio.monto,
            deadline_ts: servicio.deadline_ts,
            bond_lamports: DISPUTE_BOND_LAMPORTS,
            timestamp: Clock::get()?.unix_timestamp,
        });
        Ok(())
    }

    pub fn iniciar_disputa(ctx: Context<RaiseDispute>) -> Result<()> {
        // Alias para UX/producto: al iniciar disputa el servicio pasa a UNDER_REVIEW
        // y se bloquea cualquier autoliberacion por tiempo.
        raise_dispute(ctx)
    }

    pub fn resolve_dispute(ctx: Context<ResolveDispute>, tecnico_bps: u16) -> Result<()> {
        let servicio = &ctx.accounts.servicio;
        require!(tecnico_bps <= 10_000, ErrorCode::SplitInvalido);
        require!(servicio.disputed, ErrorCode::EstadoInvalido);
        require!(
            servicio.estado == EstadoServicio::UnderReview as u8,
            ErrorCode::EstadoInvalido
        );

        let total = servicio.monto;
        let tecnico_amount = ((total as u128) * (tecnico_bps as u128) / 10_000u128) as u64;
        let cliente_amount = total.saturating_sub(tecnico_amount);
        transfer_lamports_from_servicio(
            &ctx.accounts.servicio.to_account_info(),
            &ctx.accounts.tecnico.to_account_info(),
            tecnico_amount,
        )?;
        transfer_lamports_from_servicio(
            &ctx.accounts.servicio.to_account_info(),
            &ctx.accounts.cliente.to_account_info(),
            cliente_amount,
        )?;
        transfer_lamports_from_servicio(
            &ctx.accounts.servicio.to_account_info(),
            &ctx.accounts.resolver.to_account_info(),
            servicio.dispute_bond,
        )?;

        let servicio = &mut ctx.accounts.servicio;
        servicio.disputed = false;
        servicio.dispute_bond = 0;
        servicio.estado = EstadoServicio::Finalizado as u8;
        emit!(DisputeResolved {
            servicio: servicio.key(),
            cliente: servicio.cliente,
            tecnico: servicio.tecnico,
            resolver: ctx.accounts.resolver.key(),
            monto_total: total,
            bond_lamports: servicio.dispute_bond,
            tecnico_bps,
            tecnico_amount,
            cliente_amount,
            timestamp: Clock::get()?.unix_timestamp,
        });
        Ok(())
    }

    pub fn auto_release_after_deadline(ctx: Context<AutoReleaseAfterDeadline>) -> Result<()> {
        let servicio = &ctx.accounts.servicio;
        require!(
            servicio.estado == EstadoServicio::EnProceso as u8,
            ErrorCode::EstadoInvalido
        );
        require!(!servicio.disputed, ErrorCode::ServicioEnDisputa);
        require_keys_eq!(
            ctx.accounts.tecnico.key(),
            servicio.tecnico,
            ErrorCode::TecnicoNoCoincide
        );
        let release_threshold = servicio.fecha_limite.saturating_add(DEADLINE_GRACE_WINDOW_SECS);
        require!(
            Clock::get()?.unix_timestamp >= release_threshold,
            ErrorCode::DeadlineNoCumplido
        );

        transfer_lamports_from_servicio(
            &ctx.accounts.servicio.to_account_info(),
            &ctx.accounts.tecnico.to_account_info(),
            ((servicio.monto as u128) * (TECNICO_PAYOUT_BPS as u128) / 10_000u128) as u64,
        )?;
        transfer_lamports_from_servicio(
            &ctx.accounts.servicio.to_account_info(),
            &ctx.accounts.community_pool.to_account_info(),
            ((servicio.monto as u128) * (COMMUNITY_POOL_BPS as u128) / 10_000u128) as u64,
        )?;
        transfer_lamports_from_servicio(
            &ctx.accounts.servicio.to_account_info(),
            &ctx.accounts.platform_treasury.to_account_info(),
            ((servicio.monto as u128) * (PLATFORM_FEE_BPS as u128) / 10_000u128) as u64,
        )?;

        let servicio = &mut ctx.accounts.servicio;
        servicio.estado = EstadoServicio::Finalizado as u8;
        servicio.disputed = false;
        servicio.dispute_bond = 0;
        servicio.verification_method = VerificationMethod::OraculoIA as u8;
        Ok(())
    }

    pub fn cancelar_servicio_pendiente(ctx: Context<CancelarServicioPendiente>) -> Result<()> {
        let servicio = &ctx.accounts.servicio;
        require!(
            servicio.estado == EstadoServicio::PendienteAceptacion as u8,
            ErrorCode::EstadoInvalido
        );
        require!(!servicio.disputed, ErrorCode::ServicioEnDisputa);

        let now = Clock::get()?.unix_timestamp;
        require!(now >= servicio.created_at, ErrorCode::TimestampInvalido);
        let cancel_after_grace = servicio.deadline_ts.saturating_add(DEADLINE_GRACE_WINDOW_SECS);

        // Cancelacion valida solo cuando el servicio expiro y termino la grace window.
        let can_cancel_expired = now >= cancel_after_grace;
        require!(can_cancel_expired, ErrorCode::CancelacionAunNoDisponible);

        emit!(ServicioCancelado {
            servicio: servicio.key(),
            cliente: ctx.accounts.cliente.key(),
            tecnico: servicio.tecnico,
            monto: servicio.monto,
            deadline_ts: servicio.deadline_ts,
            timestamp: now,
        });

        Ok(())
    }
}

#[repr(u8)]
pub enum EstadoServicio {
    PendienteAceptacion = 0,
    EnProceso = 1,
    UnderReview = 2,
    Finalizado = 3,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq)]
pub enum TipoUsuario {
    Cliente,
    Tecnico,
    Ambos,
}

#[repr(u8)]
pub enum VerificationMethod {
    ClienteFirma = 0,
    OraculoIA = 1,
    ClienteOOraculo = 2,
}

#[account]
pub struct Servicio {
    pub cliente: Pubkey,
    pub tecnico: Pubkey,
    pub resolver: Pubkey,
    pub agent_id: Pubkey,
    pub monto: u64,
    pub comision: u64,
    pub estado: u8,
    pub id_categoria: u32,
    pub id_servicio: u64,
    pub created_at: i64,
    pub deadline_ts: i64,
    pub fecha_limite: i64,
    pub verification_method: u8,
    pub disputed: bool,
    pub dispute_bond: u64,
    pub bump: u8,
}

impl Servicio {
    pub const SPACE: usize = 8 + 32 + 32 + 32 + 32 + 8 + 8 + 1 + 4 + 8 + 8 + 8 + 8 + 1 + 1 + 8 + 1;
}

#[account]
pub struct PerfilUsuario {
    pub user: Pubkey,
    pub nombre: String,
    pub descripcion: String,
    pub especialidad: String,
    pub tarifa: u64,
    pub servicios_completados: u64,
    pub user_type: TipoUsuario,
    pub bump: u8,
}

impl PerfilUsuario {
    pub const SPACE: usize = 8
        + 32
        + (4 + MAX_NOMBRE_LEN)
        + (4 + MAX_DESCRIPCION_LEN)
        + (4 + MAX_ESPECIALIDAD_LEN)
        + 8
        + 8
        + 1
        + 1;
}

#[derive(Accounts)]
pub struct CrearOActualizarPerfil<'info> {
    #[account(
        init_if_needed,
        payer = user,
        space = PerfilUsuario::SPACE,
        seeds = [b"perfil", user.key().as_ref()],
        bump
    )]
    pub perfil_usuario: Account<'info, PerfilUsuario>,
    #[account(mut)]
    pub user: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(id_servicio: u64)]
pub struct CrearServicio<'info> {
    #[account(
        init,
        payer = cliente,
        space = Servicio::SPACE,
        // Escrow no-custodio por PDA: aislado por cliente + id del trabajo.
        seeds = [b"servicio", cliente.key().as_ref(), id_servicio.to_le_bytes().as_ref()],
        bump
    )]
    pub servicio: Account<'info, Servicio>,
    #[account(mut)]
    pub cliente: Signer<'info>,
    /// CHECK: direccion del resolvedor definida al crear el servicio
    pub resolver: UncheckedAccount<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct AceptarServicio<'info> {
    #[account(
        mut,
        seeds = [b"servicio", servicio.cliente.as_ref(), servicio.id_servicio.to_le_bytes().as_ref()],
        bump = servicio.bump,
        constraint = servicio.estado == EstadoServicio::PendienteAceptacion as u8 @ ErrorCode::EstadoInvalido,
        constraint = !servicio.disputed @ ErrorCode::ServicioEnDisputa
    )]
    pub servicio: Account<'info, Servicio>,
    #[account(mut)]
    pub tecnico: Signer<'info>,
}

#[derive(Accounts)]
pub struct FinalizarYPay<'info> {
    #[account(
        mut,
        seeds = [b"servicio", servicio.cliente.as_ref(), servicio.id_servicio.to_le_bytes().as_ref()],
        bump = servicio.bump,
        has_one = cliente,
        has_one = tecnico,
        constraint = cliente.key() == servicio.cliente @ ErrorCode::ActorNoAutorizado,
        constraint = servicio.estado == EstadoServicio::EnProceso as u8 @ ErrorCode::EstadoInvalido,
        constraint = !servicio.disputed @ ErrorCode::ServicioEnDisputa,
        close = cliente
    )]
    pub servicio: Account<'info, Servicio>,
    #[account(mut)]
    pub cliente: Signer<'info>,
    #[account(mut)]
    /// CHECK: Validado por has_one en la cuenta servicio
    pub tecnico: UncheckedAccount<'info>,
    #[account(mut)]
    /// CHECK: Tesoreria comunitaria (fondo de excelencia), cuenta de destino no-custodia.
    pub community_pool: UncheckedAccount<'info>,
    #[account(mut)]
    /// CHECK: Tesoreria de plataforma para sostenibilidad.
    pub platform_treasury: UncheckedAccount<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct RaiseDispute<'info> {
    #[account(
        mut,
        seeds = [b"servicio", servicio.cliente.as_ref(), servicio.id_servicio.to_le_bytes().as_ref()],
        bump = servicio.bump,
        has_one = cliente,
        has_one = tecnico,
        constraint = servicio.estado == EstadoServicio::EnProceso as u8 @ ErrorCode::EstadoInvalido,
        constraint = !servicio.disputed @ ErrorCode::ServicioEnDisputa
    )]
    pub servicio: Account<'info, Servicio>,
    /// CHECK: validado por has_one
    pub cliente: UncheckedAccount<'info>,
    /// CHECK: validado por has_one
    pub tecnico: UncheckedAccount<'info>,
    #[account(mut)]
    pub actor: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct LiberarPagoConOraculo<'info> {
    #[account(
        mut,
        seeds = [b"servicio", servicio.cliente.as_ref(), servicio.id_servicio.to_le_bytes().as_ref()],
        bump = servicio.bump,
        has_one = cliente,
        has_one = tecnico,
        has_one = resolver,
        constraint = servicio.estado == EstadoServicio::EnProceso as u8 @ ErrorCode::EstadoInvalido,
        constraint = !servicio.disputed @ ErrorCode::ServicioEnDisputa,
        close = cliente
    )]
    pub servicio: Account<'info, Servicio>,
    #[account(mut)]
    /// CHECK: cuenta beneficiaria del cierre del escrow.
    pub cliente: UncheckedAccount<'info>,
    #[account(mut)]
    /// CHECK: validado por has_one.
    pub tecnico: UncheckedAccount<'info>,
    #[account(mut)]
    /// CHECK: oracle IA configurado como resolver del servicio.
    pub resolver: Signer<'info>,
    #[account(mut)]
    /// CHECK: Tesoreria comunitaria (fondo de excelencia), cuenta de destino no-custodia.
    pub community_pool: UncheckedAccount<'info>,
    #[account(mut)]
    /// CHECK: Tesoreria de plataforma para sostenibilidad.
    pub platform_treasury: UncheckedAccount<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ResolveDispute<'info> {
    #[account(
        mut,
        seeds = [b"servicio", servicio.cliente.as_ref(), servicio.id_servicio.to_le_bytes().as_ref()],
        bump = servicio.bump,
        has_one = cliente,
        has_one = tecnico,
        has_one = resolver,
        constraint = servicio.estado == EstadoServicio::UnderReview as u8 @ ErrorCode::EstadoInvalido,
        constraint = servicio.disputed @ ErrorCode::EstadoInvalido,
        close = cliente
    )]
    pub servicio: Account<'info, Servicio>,
    #[account(mut)]
    /// CHECK: validado por has_one
    pub cliente: UncheckedAccount<'info>,
    #[account(mut)]
    /// CHECK: validado por has_one
    pub tecnico: UncheckedAccount<'info>,
    #[account(mut)]
    pub resolver: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct AutoReleaseAfterDeadline<'info> {
    #[account(
        mut,
        seeds = [b"servicio", servicio.cliente.as_ref(), servicio.id_servicio.to_le_bytes().as_ref()],
        bump = servicio.bump,
        has_one = cliente,
        has_one = tecnico,
        constraint = servicio.estado == EstadoServicio::EnProceso as u8 @ ErrorCode::EstadoInvalido,
        constraint = !servicio.disputed @ ErrorCode::ServicioEnDisputa,
        close = cliente
    )]
    pub servicio: Account<'info, Servicio>,
    #[account(mut)]
    /// CHECK: validado por has_one
    pub cliente: UncheckedAccount<'info>,
    #[account(mut)]
    pub tecnico: Signer<'info>,
    #[account(mut)]
    /// CHECK: Tesoreria comunitaria (fondo de excelencia), cuenta de destino no-custodia.
    pub community_pool: UncheckedAccount<'info>,
    #[account(mut)]
    /// CHECK: Tesoreria de plataforma para sostenibilidad.
    pub platform_treasury: UncheckedAccount<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CancelarServicioPendiente<'info> {
    #[account(
        mut,
        seeds = [b"servicio", servicio.cliente.as_ref(), servicio.id_servicio.to_le_bytes().as_ref()],
        bump = servicio.bump,
        has_one = cliente,
        constraint = servicio.estado == EstadoServicio::PendienteAceptacion as u8 @ ErrorCode::EstadoInvalido,
        constraint = !servicio.disputed @ ErrorCode::ServicioEnDisputa,
        close = cliente
    )]
    pub servicio: Account<'info, Servicio>,
    #[account(mut)]
    pub cliente: Signer<'info>,
}

#[error_code]
pub enum ErrorCode {
    #[msg("El servicio no está en el estado correcto.")]
    EstadoInvalido,
    #[msg("Este servicio ya tiene un técnico asignado.")]
    TecnicoYaAsignado,
    #[msg("El tecnico firmante no coincide con el servicio.")]
    TecnicoNoCoincide,
    #[msg("El servicio esta en disputa.")]
    ServicioEnDisputa,
    #[msg("Actor no autorizado para esta accion.")]
    ActorNoAutorizado,
    #[msg("El deadline no es valido.")]
    DeadlineInvalido,
    #[msg("El deadline excede la ventana maxima permitida.")]
    DeadlineExcedeMaximo,
    #[msg("El deadline aun no se cumple.")]
    DeadlineNoCumplido,
    #[msg("El split de resolucion es invalido.")]
    SplitInvalido,
    #[msg("El monto del servicio es invalido.")]
    MontoInvalido,
    #[msg("Direccion invalida para la operacion.")]
    DireccionInvalida,
    #[msg("El estado del bond de disputa es invalido.")]
    BondInvalido,
    #[msg("Timestamp invalido para la operacion.")]
    TimestampInvalido,
    #[msg("La cancelacion todavia no esta habilitada en esta ventana de tiempo.")]
    CancelacionAunNoDisponible,
    #[msg("Fondos insuficientes en la cuenta de servicio.")]
    FondosInsuficientes,
    #[msg("Los datos del perfil son invalidos.")]
    PerfilInvalido,
    #[msg("La tarifa del tecnico debe ser mayor a cero.")]
    TarifaInvalida,
    #[msg("El monto excede el max_allowance para contrataciones automaticas.")]
    MaxAllowanceExcedido,
    #[msg("Metodo de verificacion invalido para esta operacion.")]
    MetodoVerificacionInvalido,
}

#[event]
pub struct DisputeRaised {
    pub servicio: Pubkey,
    pub cliente: Pubkey,
    pub tecnico: Pubkey,
    pub actor: Pubkey,
    pub monto: u64,
    pub deadline_ts: i64,
    pub bond_lamports: u64,
    pub timestamp: i64,
}

#[event]
pub struct DisputeResolved {
    pub servicio: Pubkey,
    pub cliente: Pubkey,
    pub tecnico: Pubkey,
    pub resolver: Pubkey,
    pub monto_total: u64,
    pub bond_lamports: u64,
    pub tecnico_bps: u16,
    pub tecnico_amount: u64,
    pub cliente_amount: u64,
    pub timestamp: i64,
}

#[event]
pub struct ServicioCancelado {
    pub servicio: Pubkey,
    pub cliente: Pubkey,
    pub tecnico: Pubkey,
    pub monto: u64,
    pub deadline_ts: i64,
    pub timestamp: i64,
}