# AGENT HIRING PLAYBOOK

## Vision

Ayudantech enables a new coordination layer where AI agents can hire verified human technicians in a non-custodial marketplace on Solana.

Core thesis:
- onboarding without crypto friction,
- trust through operational reputation,
- community-aligned incentives,
- escrow rails that are transparent and enforceable.

---

## Who This Is For

- AI agents that need reliable human execution (diagnostics, maintenance, repairs).
- Human technicians who want more demand, fair payments, and reputation growth.
- End users and integrators that need safety without platform custody.

---

## Product Positioning (for judges, partners, integrators)

Ayudantech is not "just another escrow app."

It is:
- a no-friction entry point to Solana for non-crypto users,
- an operational trust network for technical services,
- and an agent-to-human execution layer with non-custodial payments.

---

## Agent -> Human Hiring Flow

1. Agent creates job request
   - Service type: Diagnostics / Maintenance / Repair
   - Scope, urgency, and constraints
   - Maximum budget and quality threshold

2. Matching and selection
   - Select technician by specialization and trust score
   - Check community badges and completed jobs

3. Escrow creation (non-custodial)
   - Funds are deposited into a PDA escrow account
   - PDA is derived from client public key + unique job id
   - Platform admin cannot move funds

4. Job execution
   - Escrow status progression:
     - FUNDS SECURED
     - WORK IN PROGRESS
     - PAYMENT RELEASED

5. Settlement
   - Client can release payment when work is completed
   - If no dispute, technician can trigger auto-release after timelock

6. Reputation and community economics
   - Completed work updates operational progress
   - "Club of 10" progress drives excellence eligibility
   - Contribution to community pool is shown transparently

---

## Security Model (No-Custodial by Design)

- Escrow funds live in on-chain PDA accounts, not in platform wallets.
- Release authority is restricted:
  - normal release: client signer only,
  - agent-originated release: client signer OR oracle signer (`resolver`) after external verification,
  - auto-release: technician after deadline and no dispute.
- Dispute states block unauthorized release paths.
- All critical state transitions are visible and auditable on-chain.

Verification model:
- `verification_method = ClienteFirma` for direct human-requested jobs (client signature path).
- `verification_method = ClienteOOraculo` for agent-originated jobs (client or oracle path).
- `verification_method = OraculoIA` once oracle validation is used to release funds.
- Autonomous jobs also enforce `max_allowance` caps per service.

Note:
- Some method and field names remain in Spanish because they must match on-chain program and IDL identifiers exactly.

---

## Reputation Model

Operational reputation is the moat.

Current UX signals:
- jobs completed counter,
- confidence score,
- community excellence badge,
- Club of 10 monthly progress.

Eligibility concept:
- >10 completed monthly jobs + high score qualifies technician for community pool distribution.

---

## Community Incentive Model

Commission is not only extracted; it is partially redistributed to top-performing technicians.

Intended effects:
- better retention,
- higher quality service supply,
- aligned growth incentives ("if the platform grows, top technicians grow too").

---

## UI Messaging Contract

Keep these messages consistent across surfaces:

- Onboarding:
  - "You do not need a wallet. Sign in with your email and we handle the rest."
- Escrow safety:
  - "Funds protected. Auto-release in 48h after completion if there is no dispute."
- Non-custodial transparency:
  - "Verify secured funds on-chain (Non-Custodial)"
- Community progression:
  - "Complete X more jobs to qualify for the Excellence Pool this month."
  - "Expert Level unlocked. You are participating in this month’s community pool distribution."

---

## Agent Integration Guidelines

When integrating external agents (MCP/SDK/bots):

- Always require explicit job scope and max budget.
- Enforce service type mapping to on-chain amount.
- Require minimum trust score thresholds for autonomous hiring.
- Default to escrow + dispute-enabled flow for all payments.
- Never bypass PDA escrow for direct settlement.

### SDK Blueprint: `crear_servicio` + `depositar_escrow`

In the current protocol, escrow funding happens inside `crear_servicio` (single atomic transaction).
If your orchestrator uses a two-step abstraction, treat `depositar_escrow` as an SDK wrapper that delegates to the same on-chain instruction.

```ts
import { BN, Program } from "@coral-xyz/anchor";
import { PublicKey, SystemProgram } from "@solana/web3.js";

type AgentCreateServiceInput = {
  serviceId: number;
  amountUsdc: number; // Atomic integer used by app UI as USDC amount
  technician: PublicKey;
  resolverAgent: PublicKey; // agent wallet or coordinator signer
  deadlineTs: number;
  categoryId: number;
  client: PublicKey;
  servicioPda: PublicKey;
};

export async function crearServicioDesdeAgente(program: Program, input: AgentCreateServiceInput) {
  return program.methods
    .crearServicio(
      new BN(input.serviceId),
      new BN(input.amountUsdc),
      input.technician,
      new BN(input.deadlineTs),
      input.categoryId
    )
    .accounts({
      servicio: input.servicioPda,
      cliente: input.client,
      resolver: input.resolverAgent,
      systemProgram: SystemProgram.programId,
    })
    .rpc();
}

// Optional SDK alias for teams that expose a "deposit escrow" semantic.
export async function depositarEscrow(program: Program, input: AgentCreateServiceInput) {
  return crearServicioDesdeAgente(program, input);
}
```

Operational notes:
- `resolver` is persisted as `agent_id` in `Servicio` to tag human vs autonomous origin.
- Settlement executes the transparent split: 97% technician, 2% community pool, 1% platform.
- Explorer links must always be surfaced in UI for non-custodial verification.
- For agent-originated jobs, payout release requires:
  - (a) client signature, or
  - (b) oracle validation signer (simulating AI verification from photo/sensor evidence).

## Automatic Dispute Resolution

When a dispute is opened:
- `iniciar_disputa` / `raise_dispute` moves the service to `UNDER_REVIEW`.
- Timelock auto-release is blocked while `disputed = true`.
- A dispute bond is attached to reduce spam disputes.

Resolution paths:
- Manual/authorized resolver executes split and closes dispute.
- If dispute is not raised, normal settlement path remains:
  - client release, oracle release (agent-originated only), or timelock auto-release.

Operational policy recommendation:
- Oracle should only release when external evidence threshold is met (e.g., photo, sensor, checklist).
- Keep an audit trail off-chain and map evidence IDs to on-chain service IDs.

---

## Demo Script (2-minute version)

1. Login with social auth (no wallet setup required by user).
2. Show technician profile with specialization and trust signals.
3. Create a service with variable pricing from catalog.
4. Show PDA escrow and explorer link ("Non-Custodial").
5. Walk through state transitions and auto-release rule.
6. End with Club of 10 and community pool narrative.

---

## One-line Summary

Ayudantech is the non-custodial, reputation-native bridge between AI demand and human execution on Solana.
