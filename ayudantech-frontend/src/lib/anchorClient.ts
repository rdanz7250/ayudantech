import * as anchor from "@coral-xyz/anchor";
import { Program, Idl } from "@coral-xyz/anchor";
import { Connection, PublicKey } from "@solana/web3.js";
import idl from "../idl/ayudantech.json";
import type { Wallet } from "@coral-xyz/anchor";

export const getProgram = (connection: Connection, wallet: Wallet) => {
  const provider = new anchor.AnchorProvider(
    connection,
    wallet,
    anchor.AnchorProvider.defaultOptions()
  );
  
  // Inicializamos el programa con tu IDL y el Program ID real
  return new Program(idl as Idl, provider);
};

/**
 * Funciones Espejo de tu Smart Contract (Sin resúmenes ni cambios)
 * Respetamos: crear_servicio, aceptar_servicio y finalizar_y_pagar
 */

// 1. Crear un nuevo servicio con Escrow
export const crearServicio = async (
  program: Program,
  idServicio: anchor.BN,
  montoEstimado: anchor.BN,
  tecnico: PublicKey,
  deadlineTs: anchor.BN,
  idCategoria: number,
  cliente: PublicKey,
  resolver: PublicKey
) => {
  // Lógica de semillas para encontrar la PDA del servicio: ["servicio", cliente, id_servicio]
  const [servicioPDA] = PublicKey.findProgramAddressSync(
    [
      Buffer.from("servicio"),
      cliente.toBuffer(),
      idServicio.toArrayLike(Buffer, "le", 8),
    ],
    program.programId
  );

  return await program.methods
    .crear_servicio(idServicio, montoEstimado, tecnico, deadlineTs, idCategoria)
    .accounts({
      servicio: servicioPDA,
      cliente: cliente,
      resolver: resolver,
      systemProgram: anchor.web3.SystemProgram.programId,
    })
    .rpc();
};

// 2. Aceptar un servicio (Función para el técnico)
export const aceptarServicio = async (
  program: Program,
  servicioPDA: PublicKey,
  tecnico: PublicKey
) => {
  return await program.methods
    .aceptar_servicio()
    .accounts({
      servicio: servicioPDA,
      tecnico: tecnico,
    })
    .rpc();
};

// 3. Finalizar y Pagar (Liberación del Escrow y comisión circular)
export const finalizarYPagar = async (
  program: Program,
  servicioPDA: PublicKey,
  cliente: PublicKey,
  tecnico: PublicKey
) => {
  return await program.methods
    .finalizar_y_pagar()
    .accounts({
      servicio: servicioPDA,
      cliente: cliente,
      tecnico: tecnico,
      systemProgram: anchor.web3.SystemProgram.programId,
    })
    .rpc();
};