"use client"

import { useCallback, useMemo, useRef } from "react"
import { AnchorProvider, BN, Idl, Program } from "@coral-xyz/anchor"
import { Connection, PublicKey, SystemProgram, clusterApiUrl } from "@solana/web3.js"
import idl from "@/idl/ayudantech.json"
import { useAuthWallet } from "@/hooks/use-auth-wallet"

type NumericInput = BN | number | string | bigint

type ContractServiceInput = {
  idServicio: NumericInput
  montoEstimado: NumericInput
  idCategoria: number
  cliente?: PublicKey
  tecnico: PublicKey
  resolver?: PublicKey
  deadlineTs?: NumericInput
}

export type UserType = "cliente" | "tecnico" | "ambos"

type ProfileInput = {
  nombre: string
  descripcion: string
  especialidad: string
  tarifa: NumericInput
  userType: UserType
}

type CompletePaymentInput = {
  idServicio: NumericInput
  cliente: PublicKey
  tecnico: PublicKey
}

type CancelPendingInput = {
  idServicio: NumericInput
  cliente?: PublicKey
}

type RpcMethodBuilder = {
  accounts: (accounts: Record<string, PublicKey>) => {
    rpc: () => Promise<string>
  }
}

type CreateServiceMethod = (
  idServicio: BN,
  montoEstimado: BN,
  tecnico: PublicKey,
  deadlineTs: BN,
  idCategoria: number
) => RpcMethodBuilder

type FinalizePaymentMethod = () => RpcMethodBuilder

type AcceptServiceMethod = () => RpcMethodBuilder
type CancelPendingMethod = () => RpcMethodBuilder

type AyudantechMethods = {
  crear_servicio?: CreateServiceMethod
  crearServicio?: CreateServiceMethod
  aceptar_servicio?: AcceptServiceMethod
  aceptarServicio?: AcceptServiceMethod
  cancelar_servicio_pendiente?: CancelPendingMethod
  cancelarServicioPendiente?: CancelPendingMethod
  finalizar_y_pagar?: FinalizePaymentMethod
  finalizarYPagar?: FinalizePaymentMethod
  crear_o_actualizar_perfil?: (
    nombre: string,
    descripcion: string,
    especialidad: string,
    tarifa: BN,
    userType:
      | { cliente: Record<string, never> }
      | { tecnico: Record<string, never> }
      | { ambos: Record<string, never> }
  ) => RpcMethodBuilder
  crearOActualizarPerfil?: (
    nombre: string,
    descripcion: string,
    especialidad: string,
    tarifa: BN,
    userType:
      | { cliente: Record<string, never> }
      | { tecnico: Record<string, never> }
      | { ambos: Record<string, never> }
  ) => RpcMethodBuilder
}

type ServicioAccount = {
  cliente: PublicKey
  tecnico: PublicKey
  resolver: PublicKey
  agentId: PublicKey
  monto: BN
  comision: BN
  estado: number
  idCategoria: number
  idServicio: BN
  createdAt: BN
  deadlineTs: BN
  disputed: boolean
  disputeBond: BN
  bump: number
}

type ServicioAccountClient = {
  all: (
    filters?: Array<{
      memcmp: {
        offset: number
        bytes: string
      }
    }>
  ) => Promise<Array<{ publicKey: PublicKey; account: ServicioAccount }>>
}

type PerfilUsuarioAccount = {
  user: PublicKey
  nombre: string
  descripcion: string
  especialidad: string
  tarifa: BN
  serviciosCompletados: BN
  userType: unknown
  bump: number
}

type PerfilUsuarioAccountClient = {
  all: () => Promise<Array<{ publicKey: PublicKey; account: PerfilUsuarioAccount }>>
}

export type ServiceStatus =
  | "pending_assignment"
  | "expired_unaccepted"
  | "in_progress"
  | "disputed"
  | "completed"

export type OnchainService = {
  servicioPda: PublicKey
  cliente: PublicKey
  tecnico: PublicKey
  agentId: PublicKey
  monto: BN
  estado: number
  idCategoria: number
  idServicio: BN
  deadlineTs: BN
  createdAt: BN
  status: ServiceStatus
}

export type OnchainProfile = {
  perfilPda: PublicKey
  user: PublicKey
  nombre: string
  descripcion: string
  especialidad: string
  tarifa: BN
  serviciosCompletados: BN
  userType: UserType
}

const programId = new PublicKey(idl.address)
const communityPoolTreasury = process.env.NEXT_PUBLIC_COMMUNITY_POOL_TREASURY
  ? new PublicKey(process.env.NEXT_PUBLIC_COMMUNITY_POOL_TREASURY)
  : null
const platformTreasury = process.env.NEXT_PUBLIC_PLATFORM_TREASURY
  ? new PublicKey(process.env.NEXT_PUBLIC_PLATFORM_TREASURY)
  : null
const CLIENT_OFFSET = 8
const TECHNICIAN_OFFSET = CLIENT_OFFSET + 32
const CACHE_TTL_MS = 15_000
const DEADLINE_GRACE_WINDOW_SECS = 300
const PERFIL_PDA_SEED = "perfil"
// Must stay in sync with Rust `PerfilUsuario::SPACE`.
const PERFIL_USUARIO_SPACE = 438

const toBN = (value: NumericInput) => {
  if (BN.isBN(value)) return value
  return new BN(value.toString())
}

const toFriendlyError = (error: unknown) => {
  const raw = error instanceof Error ? error.message : "Transaction simulation failed"
  if (raw.toLowerCase().includes("insufficient")) {
    return "No tienes saldo suficiente para completar esta accion."
  }
  return "Hubo un pequeno problema, intenta de nuevo."
}

const logSimulationError = (_context: string, _error: unknown) => {}

const toUserTypeEnum = (userType: UserType) => {
  if (userType === "tecnico") return { tecnico: {} as Record<string, never> }
  if (userType === "ambos") return { ambos: {} as Record<string, never> }
  return { cliente: {} as Record<string, never> }
}

const fromUserTypeEnum = (value: unknown): UserType => {
  if (typeof value === "object" && value !== null) {
    if ("tecnico" in (value as Record<string, unknown>)) return "tecnico"
    if ("ambos" in (value as Record<string, unknown>)) return "ambos"
  }
  return "cliente"
}

const resolveServiceStatus = (estado: number, deadlineTs?: BN): ServiceStatus => {
  const now = Math.floor(Date.now() / 1000)
  if (estado === 0) {
    if (deadlineTs && now >= Number(deadlineTs.toString()) + DEADLINE_GRACE_WINDOW_SECS) {
      return "expired_unaccepted"
    }
    return "pending_assignment"
  }
  if (estado === 1) return "in_progress"
  if (estado === 2) return "disputed"
  return "completed"
}

export function useAnchorProvider() {
  const { anchorWallet } = useAuthWallet()
  const connection = useMemo(
    () => new Connection(process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? clusterApiUrl("devnet"), "confirmed"),
    []
  )

  return useMemo(() => {
    if (!anchorWallet) return null
    return new AnchorProvider(connection, anchorWallet, AnchorProvider.defaultOptions())
  }, [anchorWallet, connection])
}

export function useAyudantech() {
  const provider = useAnchorProvider()
  const { publicKey } = useAuthWallet()
  const providerConnection = provider?.connection
  const cacheRef = useRef(
    new Map<
      string,
      {
        at: number
        data: OnchainService[]
      }
    >()
  )
  const inflightRef = useRef(new Map<string, Promise<OnchainService[]>>())

  const program = useMemo(() => {
    if (!provider) return null
    return new Program(idl as Idl, provider)
  }, [provider])

  const deriveServicioPda = useCallback((cliente: PublicKey, idServicio: NumericInput) => {
    const servicioId = toBN(idServicio)

    return PublicKey.findProgramAddressSync(
      [
        Buffer.from("servicio"),
        cliente.toBuffer(),
        servicioId.toArrayLike(Buffer, "le", 8),
      ],
      programId
    )[0]
  }, [])

  const derivePerfilPda = useCallback((user: PublicKey) => {
    return PublicKey.findProgramAddressSync([Buffer.from(PERFIL_PDA_SEED), user.toBuffer()], programId)[0]
  }, [])

  const contractService = useCallback(
    async ({ idServicio, montoEstimado, idCategoria, cliente, tecnico, resolver, deadlineTs }: ContractServiceInput) => {
      if (!provider || !program || !publicKey) {
        throw new Error("Inicia sesion con Google para firmar la transaccion.")
      }

      const clienteKey = cliente ?? publicKey
      const resolverKey = resolver ?? clienteKey
      const servicioPda = deriveServicioPda(clienteKey, idServicio)
      const serviceId = toBN(idServicio)
      const estimatedAmount = toBN(montoEstimado)
      const defaultDeadlineTs = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 3
      const deadline = toBN(deadlineTs ?? defaultDeadlineTs)
      const methods = program.methods as unknown as AyudantechMethods
      const createServiceMethod = methods.crear_servicio ?? methods.crearServicio

      if (!createServiceMethod) {
        throw new Error("El IDL no expone crear_servicio.")
      }

      let signature = ""
      try {
        signature = await createServiceMethod(serviceId, estimatedAmount, tecnico, deadline, idCategoria)
          .accounts({
            servicio: servicioPda,
            cliente: clienteKey,
            resolver: resolverKey,
            systemProgram: SystemProgram.programId,
          })
          .rpc()
      } catch (error) {
        throw new Error(toFriendlyError(error))
      }
      cacheRef.current.clear()
      inflightRef.current.clear()

      let acceptanceSignature: string | null = null

      const acceptMethod = methods.aceptar_servicio ?? methods.aceptarServicio
      if (!acceptMethod) {
        throw new Error("El IDL no expone aceptar_servicio.")
      }

      if (publicKey.equals(tecnico)) {
        acceptanceSignature = await acceptMethod()
          .accounts({
            servicio: servicioPda,
            tecnico,
          })
          .rpc()
      }

      return { signature, acceptanceSignature, servicioPda }
    },
    [deriveServicioPda, program, provider, publicKey]
  )

  const acceptService = useCallback(
    async ({ idServicio, cliente, tecnico }: CompletePaymentInput) => {
      if (!program) {
        throw new Error("Inicia sesion con Google para firmar la transaccion.")
      }

      const servicioPda = deriveServicioPda(cliente, idServicio)
      const methods = program.methods as unknown as AyudantechMethods
      const acceptMethod = methods.aceptar_servicio ?? methods.aceptarServicio

      if (!acceptMethod) {
        throw new Error("El IDL no expone aceptar_servicio.")
      }

      let signature = ""
      try {
        signature = await acceptMethod()
          .accounts({
            servicio: servicioPda,
            tecnico,
          })
          .rpc()
      } catch (error) {
        throw new Error(toFriendlyError(error))
      }
      cacheRef.current.clear()
      inflightRef.current.clear()

      return { signature, servicioPda }
    },
    [deriveServicioPda, program]
  )

  const completePayment = useCallback(
    async ({ idServicio, cliente, tecnico }: CompletePaymentInput) => {
      if (!program) {
        throw new Error("Inicia sesion con Google para firmar la transaccion.")
      }

      const servicioPda = deriveServicioPda(cliente, idServicio)
      const methods = program.methods as unknown as AyudantechMethods
      const finalizeMethod = methods.finalizar_y_pagar ?? methods.finalizarYPagar

      if (!finalizeMethod) {
        throw new Error("El IDL no expone finalizar_y_pagar.")
      }
      if (!communityPoolTreasury || !platformTreasury) {
        throw new Error(
          "Configura NEXT_PUBLIC_COMMUNITY_POOL_TREASURY y NEXT_PUBLIC_PLATFORM_TREASURY para aplicar split de comisiones."
        )
      }

      let signature = ""
      try {
        signature = await finalizeMethod()
          .accounts({
            servicio: servicioPda,
            cliente,
            tecnico,
            communityPool: communityPoolTreasury,
            platformTreasury,
            systemProgram: SystemProgram.programId,
          })
          .rpc()
      } catch (error) {
        throw new Error(toFriendlyError(error))
      }
      cacheRef.current.clear()
      inflightRef.current.clear()

      return { signature, servicioPda }
    },
    [deriveServicioPda, program]
  )

  const cancelPendingService = useCallback(
    async ({ idServicio, cliente }: CancelPendingInput) => {
      if (!program || !publicKey) {
        throw new Error("Inicia sesion con Google para firmar la transaccion.")
      }

      const clienteKey = cliente ?? publicKey
      const servicioPda = deriveServicioPda(clienteKey, idServicio)
      const methods = program.methods as unknown as AyudantechMethods
      const cancelMethod = methods.cancelar_servicio_pendiente ?? methods.cancelarServicioPendiente

      if (!cancelMethod) {
        throw new Error("El IDL no expone cancelar_servicio_pendiente.")
      }

      let signature = ""
      try {
        signature = await cancelMethod()
          .accounts({
            servicio: servicioPda,
            cliente: clienteKey,
          })
          .rpc()
      } catch (error) {
        throw new Error(toFriendlyError(error))
      }
      cacheRef.current.clear()
      inflightRef.current.clear()

      return { signature, servicioPda }
    },
    [deriveServicioPda, program, publicKey]
  )

  const createOrUpdateProfile = useCallback(
    async ({ nombre, descripcion, especialidad, tarifa, userType }: ProfileInput) => {
      if (!program || !publicKey || !providerConnection) {
        throw new Error("Inicia sesion con Google para crear tu perfil.")
      }

      const requiredRentLamports =
        await providerConnection.getMinimumBalanceForRentExemption(PERFIL_USUARIO_SPACE)
      const userBalance = await providerConnection.getBalance(publicKey, "confirmed")

      if (userBalance === 0) {
        try {
          const airdropSignature = await providerConnection.requestAirdrop(publicKey, 1_000_000_000)
          const { blockhash, lastValidBlockHeight } =
            await providerConnection.getLatestBlockhash("confirmed")
          await providerConnection.confirmTransaction(
            { signature: airdropSignature, blockhash, lastValidBlockHeight },
            "confirmed"
          )
        } catch (airdropError) {
          logSimulationError("Airdrop automatico fallido al crear perfil", airdropError)
          throw new Error(
            "Tu wallet esta en 0 y no pudimos pedir airdrop automatico. Fondea la wallet en Devnet e intenta de nuevo."
          )
        }
      }

      const balanceAfterAirdrop = await providerConnection.getBalance(publicKey, "confirmed")
      if (balanceAfterAirdrop < requiredRentLamports) {
        throw new Error(
          `Saldo insuficiente para renta del perfil. Necesitas al menos ${requiredRentLamports} unidades de red en Devnet.`
        )
      }

      const perfilPda = derivePerfilPda(publicKey)
      const methods = program.methods as unknown as AyudantechMethods
      const profileMethod = methods.crear_o_actualizar_perfil ?? methods.crearOActualizarPerfil
      if (!profileMethod) {
        throw new Error("El IDL no expone crear_o_actualizar_perfil.")
      }

      let signature = ""
      try {
        signature = await profileMethod(
          nombre,
          descripcion,
          especialidad,
          toBN(tarifa),
          toUserTypeEnum(userType)
        )
          .accounts({
            perfilUsuario: perfilPda,
            user: publicKey,
            systemProgram: SystemProgram.programId,
          })
          .rpc()
      } catch (error) {
        logSimulationError("Fallo de simulacion al crear/actualizar perfil", error)
        throw new Error(toFriendlyError(error))
      }

      return { signature, perfilPda }
    },
    [derivePerfilPda, program, providerConnection, publicKey]
  )

  const getMyProfile = useCallback(async (): Promise<OnchainProfile | null> => {
    if (!program || !publicKey) return null
    const perfilPda = derivePerfilPda(publicKey)
    const accountClient = (
      (program.account as Record<string, unknown>)?.perfilUsuario ??
      (program.account as Record<string, unknown>)?.PerfilUsuario
    ) as { fetchNullable: (address: PublicKey) => Promise<PerfilUsuarioAccount | null> } | undefined
    if (!accountClient) return null
    const account = await accountClient.fetchNullable(perfilPda)
    if (!account) return null

    return {
      perfilPda,
      user: account.user,
      nombre: account.nombre,
      descripcion: account.descripcion,
      especialidad: account.especialidad,
      tarifa: account.tarifa,
      serviciosCompletados: account.serviciosCompletados,
      userType: fromUserTypeEnum(account.userType),
    }
  }, [derivePerfilPda, program, publicKey])

  const getAllProfiles = useCallback(async (): Promise<OnchainProfile[]> => {
    if (!program) return []
    const accountClient = (
      (program.account as Record<string, unknown>)?.perfilUsuario ??
      (program.account as Record<string, unknown>)?.PerfilUsuario
    ) as PerfilUsuarioAccountClient | undefined
    if (!accountClient) return []

    const rows = await accountClient.all()
    return rows
      .map(({ publicKey, account }) => ({
        perfilPda: publicKey,
        user: account.user,
        nombre: account.nombre,
        descripcion: account.descripcion,
        especialidad: account.especialidad,
        tarifa: account.tarifa,
        serviciosCompletados: account.serviciosCompletados,
        userType: fromUserTypeEnum(account.userType),
      }))
      .filter((profile) => profile.userType === "tecnico" || profile.userType === "ambos")
  }, [program])

  const mapServices = useCallback(
    (rows: Array<{ publicKey: PublicKey; account: ServicioAccount }>) => {
      return rows.map(({ publicKey, account }) => ({
        servicioPda: publicKey,
        cliente: account.cliente,
        tecnico: account.tecnico,
        agentId: account.agentId,
        monto: account.monto,
        estado: account.estado,
        idCategoria: account.idCategoria,
        idServicio: account.idServicio,
        deadlineTs: account.deadlineTs,
        createdAt: account.createdAt,
        status: resolveServiceStatus(account.estado, account.deadlineTs),
      }))
    },
    []
  )

  const getCachedServices = useCallback(
    async (
      cacheKey: string,
      filters?: Array<{
        memcmp: {
          offset: number
          bytes: string
        }
      }>
    ) => {
      const accountClient = (
        (program?.account as Record<string, unknown>)?.servicio ??
        (program?.account as Record<string, unknown>)?.Servicio
      ) as ServicioAccountClient | undefined

      if (!accountClient) {
        throw new Error("No se pudo acceder a la cuenta Servicio del IDL.")
      }

      const now = Date.now()
      const cached = cacheRef.current.get(cacheKey)
      if (cached && now - cached.at < CACHE_TTL_MS) return cached.data

      const fetchAndCache = async () => {
        const rows = await accountClient.all(filters)
        const data = mapServices(rows)
        cacheRef.current.set(cacheKey, { at: Date.now(), data })
        return data
      }

      const inFlight = inflightRef.current.get(cacheKey)
      if (inFlight) {
        return inFlight
      }

      if (cached) {
        const revalidation = fetchAndCache().finally(() => {
          inflightRef.current.delete(cacheKey)
        })
        inflightRef.current.set(cacheKey, revalidation)
        return cached.data
      }

      const request = fetchAndCache().finally(() => {
        inflightRef.current.delete(cacheKey)
      })
      inflightRef.current.set(cacheKey, request)
      return request
    },
    [mapServices, program]
  )

  const getAllServices = useCallback(async () => {
    if (!program) return []
    return getCachedServices("all")
  }, [getCachedServices, program])

  const getClientServices = useCallback(
    async (cliente?: PublicKey) => {
      if (!publicKey) return []
      const clienteKey = cliente ?? publicKey
      return getCachedServices(`client:${clienteKey.toBase58()}`, [
        {
          memcmp: {
            offset: CLIENT_OFFSET,
            bytes: clienteKey.toBase58(),
          },
        },
      ])
    },
    [getCachedServices, publicKey]
  )

  const getTechnicianServices = useCallback(
    async (tecnico?: PublicKey) => {
      if (!publicKey) return []
      const tecnicoKey = tecnico ?? publicKey
      return getCachedServices(`technician:${tecnicoKey.toBase58()}`, [
        {
          memcmp: {
            offset: TECHNICIAN_OFFSET,
            bytes: tecnicoKey.toBase58(),
          },
        },
      ])
    },
    [getCachedServices, publicKey]
  )

  const getTechnicianPendingRequests = useCallback(
    async (tecnico?: PublicKey) => {
      const technicianServices = await getTechnicianServices(tecnico)

      return technicianServices.filter((service) => service.status === "pending_assignment")
    },
    [getTechnicianServices]
  )

  return {
    program,
    programId,
    provider,
    contractReady: Boolean(provider && program && publicKey),
    contractService,
    acceptService,
    completePayment,
    cancelPendingService,
    createOrUpdateProfile,
    getMyProfile,
    getAllProfiles,
    getAllServices,
    getClientServices,
    getTechnicianServices,
    getTechnicianPendingRequests,
    cacheConfig: { ttlMs: CACHE_TTL_MS },
    invalidateServiceCache: () => {
      cacheRef.current.clear()
      inflightRef.current.clear()
    },
    deriveServicioPda,
    derivePerfilPda,
  }
}
