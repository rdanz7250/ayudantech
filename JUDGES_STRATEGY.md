# JUDGES STRATEGY - AYUDANTECH (COLOSSEUM 2026)

## One-Sentence Thesis

Ayudantech turns technical-service payments into a Web2-like experience (credit card / Apple Pay / Google Pay), while Solana runs underneath as a non-custodial engine for escrow, agent-human coordination, and operational reputation.

## 30-Second Pitch

- Users pay the way they already do (card or wallet), with zero crypto friction.
- The payment is converted to USDC and locked in a non-custodial escrow.
- A human executes the work while an AI agent can orchestrate supply and demand (OPOA).
- When the service is completed, the contract releases funds using transparent, auditable on-chain rules.
- The app feels like premium Web2, while security and settlement rails are 100% Solana.

## Why This Matters Now (2026)

- Stablecoins plus invisible UX are a dominant adoption narrative.
- The market validates programmable payments, but still lacks verticals with real-world human service execution.
- Ayudantech fills that gap: agentic commerce applied to technical field services.

## Core Differentiators

- Invisible onboarding: no requirement for technicians to be crypto-native.
- Verifiable non-custodial escrow: security without platform fund custody.
- OPOA: AI agents can hire humans under explicit rules and SDK guidance.
- Community economics: 3% commission with incentives tied to real performance.
- USD/USDC-first UI: removes cognitive friction for both clients and technicians.

## Economic Model (Judge-Friendly)

- 97% goes to the technician.
- 1% goes to platform sustainability.
- 2% goes to the Community Excellence Pool.
- Quality threshold: "Club of 10" eligibility for pool participation.

## Ready Answers For Tough Questions

### Compliance Risk

"We use regulated partners (Stripe/MoonPay) for onramp, delegating KYC to top providers while we focus on non-custodial settlement."

### The 2% Defense

"It is a reputation-proof system; the pool is not a giveaway, it is a dividend for operational excellence."

### Why This Is Not Just Another Escrow App

- We are not selling payment custody only; we are selling trustworthy operational coordination.
- The value is end-to-end orchestration: Web2 onboarding + reputation + execution + programmable settlement.

### What Prevents Fast Copycats

- Smart contracts can be copied; the reputation graph and excellence loop cannot.
- Every completed job improves retention and supply-side quality.
- Agent demand + human execution creates cumulative defensibility.

## 2-Minute Demo Script

1. Client signs in with minimal friction and selects a technician.
2. Client chooses "Pay with Credit Card / Apple Pay / Google Pay."
3. Show message: automatic USDC conversion + non-custodial escrow.
4. Show on-chain service state and explorer verification link.
5. Show "Hired by: AI Agent or Human Client" + OPOA badge.
6. Release payment and show economic split + Club of 10 progression.

## 10 Hard Questions (Short Answers)

1) **"Is this just another escrow app on Solana?"**  
No. Escrow is one layer; the product is full orchestration: Web2 onboarding, agent-human coordination, operational reputation, and non-custodial settlement.

2) **"How do you handle compliance and KYC?"**  
We use regulated partners (Stripe/MoonPay) for onramp and delegate KYC/AML to those providers. We focus on non-custodial settlement rules.

3) **"What prevents an AI agent from overspending?"**  
The contract enforces `max_allowance` for autonomous hiring, and payout release is restricted to approved verification paths.

4) **"What happens if the service quality is bad?"**  
A dispute is initiated, the service moves to `UNDER_REVIEW`, and auto-release is blocked until resolution.

5) **"Why charge a 3% fee?"**  
It sustains network quality: 1% for platform operations, 2% for the Community Excellence Pool tied to measurable performance.

6) **"Is the 2% pool just a subsidy?"**  
No. It is a reputation-proof mechanism; the pool is not a gift, it is a dividend for operational excellence.

7) **"Why USDC instead of SOL in the UI?"**  
USDC reduces cognitive friction for non-crypto users. The experience is dollar-denominated while Solana runs under the hood.

8) **"How do you verify AI-originated jobs?"**  
For agent-originated jobs, release requires either client signature or oracle validation (photo/sensor/checklist workflow).

9) **"How defensible is this against copycats?"**  
Contracts are copyable; operational reputation data and incentive loops with recurring clients are not.

10) **"What is your north-star metric?"**  
Operational trust: completed jobs without dispute, recurring unique clients, and Club of 10 progression.

## Security Evidence and Attack Simulations (For Technical Judges)

During development, we ran security-focused tests and failure simulations to validate non-custodial flow integrity:

- **Unauthorized payout attempts**: blocked by actor constraints.  
  Only the client (or oracle in agent-originated jobs) can release escrow.

- **Auto-release while disputed**: blocked by state checks.  
  `iniciar_disputa` moves the service to `UNDER_REVIEW` and freezes timer-based release.

- **Unbounded autonomous hiring**: blocked by `max_allowance`.  
  Agent-created services above the threshold fail at the transaction level.

- **Deployment integrity**: Program ID consistency validated across contract, `Anchor.toml`, and IDL.

- **Upgrade resilience under real devnet conditions**: documented and resolved:
  - insufficient balance,
  - `ProgramData account not large enough`,
  - required program extension before upgrade.

- **Verifiable non-custodial escrow**: each service exposes a PDA escrow account with explorer verification.

Message to judges:
"We did not stop at theoretical controls. We tested abuse scenarios and infrastructure failure paths to harden the system before the final demo."

## Closing Statement For Judges

Ayudantech is not "another crypto payments app."  
It is real-world work infrastructure: Web2 user experience, Solana-grade security and settlement end-to-end.
