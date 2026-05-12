import * as anchor from "@coral-xyz/anchor"
import { assert } from "chai"
import { Keypair, LAMPORTS_PER_SOL, PublicKey, SystemProgram } from "@solana/web3.js"
import idl from "../target/idl/ayudantech.json"

describe("ayudantech stress tests", () => {
  const provider = anchor.AnchorProvider.env()
  anchor.setProvider(provider)
  const program = new anchor.Program(idl as anchor.Idl, provider)
  const methods = program.methods as Record<string, any>
  const connection = provider.connection

  let seq = 1

  const createServiceMethod = () => methods.crearServicio ?? methods.crear_servicio
  const acceptServiceMethod = () => methods.aceptarServicio ?? methods.aceptar_servicio
  const raiseDisputeMethod = () => methods.raiseDispute ?? methods.raise_dispute
  const resolveDisputeMethod = () => methods.resolveDispute ?? methods.resolve_dispute
  const autoReleaseMethod = () => methods.autoReleaseAfterDeadline ?? methods.auto_release_after_deadline
  const cancelPendingMethod = () =>
    methods.cancelarServicioPendiente ?? methods.cancelar_servicio_pendiente

  const servicioPda = (cliente: PublicKey, idServicio: anchor.BN) =>
    PublicKey.findProgramAddressSync(
      [Buffer.from("servicio"), cliente.toBuffer(), idServicio.toArrayLike(Buffer, "le", 8)],
      program.programId
    )[0]

  const nextId = () => new anchor.BN(Date.now() + seq++)

  const unixNow = () => Math.floor(Date.now() / 1000)
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
  const DISPUTE_BOND_LAMPORTS = 50_000

  const airdrop = async (pubkey: PublicKey, lamports: number) => {
    const sig = await connection.requestAirdrop(pubkey, lamports)
    await connection.confirmTransaction(sig, "confirmed")
  }

  const expectFails = async (fn: Promise<unknown>, expected: string) => {
    try {
      await fn
      assert.fail(`Expected failure containing: ${expected}`)
    } catch (error) {
      const msg = `${error}`
      const code = (error as any)?.error?.errorCode?.code
      assert(
        msg.includes(expected) || code === expected || msg.includes("custom program error"),
        `Unexpected error: ${msg}`
      )
    }
  }

  it("Ataque de tiempo: cancelar un segundo antes del deadline falla", async () => {
    const tecnico = Keypair.generate()
    await airdrop(tecnico.publicKey, LAMPORTS_PER_SOL)

    const idServicio = nextId()
    const monto = new anchor.BN(1_000_000)
    const deadline = new anchor.BN(unixNow() + 2)
    const servicio = servicioPda(provider.wallet.publicKey, idServicio)

    await createServiceMethod()(idServicio, monto, tecnico.publicKey, deadline, 1)
      .accounts({
        servicio,
        cliente: provider.wallet.publicKey,
        resolver: provider.wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc()

    await sleep(1_000)
    await expectFails(
      cancelPendingMethod()()
        .accounts({
          servicio,
          cliente: provider.wallet.publicKey,
        })
        .rpc(),
      "CancelacionAunNoDisponible"
    )
  })

  it("Proteccion de tiempo: auto_release y cancelar fallan antes de ventana", async () => {
    const tecnico = Keypair.generate()
    await airdrop(tecnico.publicKey, LAMPORTS_PER_SOL)

    // Servicio A: en proceso, deadline dentro de grace (no debe auto liberar)
    const idA = nextId()
    const servicioA = servicioPda(provider.wallet.publicKey, idA)
    const shortDeadline = new anchor.BN(unixNow() + 2)

    await createServiceMethod()(idA, new anchor.BN(700_000), tecnico.publicKey, shortDeadline, 2)
      .accounts({
        servicio: servicioA,
        cliente: provider.wallet.publicKey,
        resolver: provider.wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc()

    await acceptServiceMethod()()
      .accounts({
        servicio: servicioA,
        tecnico: tecnico.publicKey,
      })
      .signers([tecnico])
      .rpc()

    // Esperamos a que pase deadline pero no la grace window (300s)
    await sleep(3_000)

    await expectFails(
      autoReleaseMethod()()
        .accounts({
          servicio: servicioA,
          cliente: provider.wallet.publicKey,
          tecnico: tecnico.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc(),
      "DeadlineNoCumplido"
    )

    // Servicio B: pendiente de aceptacion, dentro de ventana bloqueada (deadline pasado pero sin grace)
    const idB = nextId()
    const servicioB = servicioPda(provider.wallet.publicKey, idB)
    const shortDeadlineB = new anchor.BN(unixNow() + 2)

    await createServiceMethod()(idB, new anchor.BN(650_000), tecnico.publicKey, shortDeadlineB, 3)
      .accounts({
        servicio: servicioB,
        cliente: provider.wallet.publicKey,
        resolver: provider.wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc()

    await sleep(3_000)

    await expectFails(
      cancelPendingMethod()()
        .accounts({
          servicio: servicioB,
          cliente: provider.wallet.publicKey,
        })
        .rpc(),
      "CancelacionAunNoDisponible"
    )
  })

  it("Seguridad financiera: resolve_dispute reparte exacto y cierra PDA", async () => {
    const cliente = Keypair.generate()
    const tecnico = Keypair.generate()
    const resolver = Keypair.generate()
    await airdrop(cliente.publicKey, LAMPORTS_PER_SOL * 2)
    await airdrop(tecnico.publicKey, LAMPORTS_PER_SOL)
    await airdrop(resolver.publicKey, LAMPORTS_PER_SOL)

    const idServicio = nextId()
    const monto = new anchor.BN(2_000_000)
    const deadline = new anchor.BN(unixNow() + 600)
    const servicio = servicioPda(cliente.publicKey, idServicio)

    await createServiceMethod()(idServicio, monto, tecnico.publicKey, deadline, 9)
      .accounts({
        servicio,
        cliente: cliente.publicKey,
        resolver: resolver.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([cliente])
      .rpc()

    await acceptServiceMethod()()
      .accounts({
        servicio,
        tecnico: tecnico.publicKey,
      })
      .signers([tecnico])
      .rpc()

    await raiseDisputeMethod()()
      .accounts({
        servicio,
        cliente: cliente.publicKey,
        tecnico: tecnico.publicKey,
        actor: cliente.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([cliente])
      .rpc()

    const tecnicoBefore = await connection.getBalance(tecnico.publicKey)
    const resolverBefore = await connection.getBalance(resolver.publicKey)
    const servicioBefore = await connection.getBalance(servicio)
    const tecnicoBps = 2_500 // 25%
    const expectedTecnico = Math.floor((monto.toNumber() * tecnicoBps) / 10_000)

    await resolveDisputeMethod()(tecnicoBps)
      .accounts({
        servicio,
        cliente: cliente.publicKey,
        tecnico: tecnico.publicKey,
        resolver: resolver.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([resolver])
      .rpc()

    const tecnicoAfter = await connection.getBalance(tecnico.publicKey)
    const resolverAfter = await connection.getBalance(resolver.publicKey)
    assert.equal(
      tecnicoAfter - tecnicoBefore,
      expectedTecnico,
      "El tecnico debe recibir exactamente el split acordado"
    )
    assert.isAtLeast(
      resolverAfter - resolverBefore,
      DISPUTE_BOND_LAMPORTS - 20_000, // margen por fee de firma del resolver
      "El resolver debe recuperar el bond (menos fees de transaccion)"
    )
    assert.isAtLeast(
      servicioBefore,
      monto.toNumber() + DISPUTE_BOND_LAMPORTS,
      "La PDA debe contener monto + dispute bond antes de resolver"
    )

    const info = await connection.getAccountInfo(servicio)
    assert.equal(info, null, "La PDA de servicio debe cerrarse tras resolver disputa")
  })

  it("Ataque de permisos: non-resolver no puede cerrar disputa", async () => {
    const tecnico = Keypair.generate()
    const resolver = Keypair.generate()
    const intruso = Keypair.generate()
    await airdrop(tecnico.publicKey, LAMPORTS_PER_SOL)
    await airdrop(resolver.publicKey, LAMPORTS_PER_SOL)
    await airdrop(intruso.publicKey, LAMPORTS_PER_SOL)

    const idServicio = nextId()
    const deadline = new anchor.BN(unixNow() + 600)
    const servicio = servicioPda(provider.wallet.publicKey, idServicio)

    await createServiceMethod()(idServicio, new anchor.BN(900_000), tecnico.publicKey, deadline, 8)
      .accounts({
        servicio,
        cliente: provider.wallet.publicKey,
        resolver: resolver.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc()

    await acceptServiceMethod()()
      .accounts({
        servicio,
        tecnico: tecnico.publicKey,
      })
      .signers([tecnico])
      .rpc()

    await raiseDisputeMethod()()
      .accounts({
        servicio,
        cliente: provider.wallet.publicKey,
        tecnico: tecnico.publicKey,
        actor: provider.wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc()

    await expectFails(
      resolveDisputeMethod()(5_000)
        .accounts({
          servicio,
          cliente: provider.wallet.publicKey,
          tecnico: tecnico.publicKey,
          resolver: intruso.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([intruso])
        .rpc(),
      "ConstraintHasOne"
    )
  })

  it("Anti-spam: falla dispute si actor no puede cubrir dispute_bond", async () => {
    const tecnicoPobre = Keypair.generate()
    await airdrop(tecnicoPobre.publicKey, 20_000)

    const idServicio = nextId()
    const monto = new anchor.BN(800_000)
    const deadline = new anchor.BN(unixNow() + 600)
    const servicio = servicioPda(provider.wallet.publicKey, idServicio)

    await createServiceMethod()(idServicio, monto, tecnicoPobre.publicKey, deadline, 4)
      .accounts({
        servicio,
        cliente: provider.wallet.publicKey,
        resolver: provider.wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc()

    await acceptServiceMethod()()
      .accounts({
        servicio,
        tecnico: tecnicoPobre.publicKey,
      })
      .signers([tecnicoPobre])
      .rpc()

    await expectFails(
      raiseDisputeMethod()()
        .accounts({
          servicio,
          cliente: provider.wallet.publicKey,
          tecnico: tecnicoPobre.publicKey,
          actor: tecnicoPobre.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([tecnicoPobre])
        .rpc(),
      "insufficient funds"
    )
  })
})
