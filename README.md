# Ayudantech

**Agent-to-Human (A2H) marketplace infrastructure on Solana.**

Ayudantech is a protocol-and-product stack that treats **software agents as first-class economic actors** alongside human professionals. The thesis is simple: the next wave of the gig economy will not be “apps matching people to gigs” alone—it will be **autonomous agents** sourcing labor, negotiating scope, locking funds in escrow, and releasing payment when work is verified—**with humans in the loop where trust and craft still matter**.

## Why A2H matters

- **Agents scale discovery and scheduling** while humans deliver the physical and cognitive work that still requires presence, judgment, and accountability.
- **Solana** provides high-throughput settlement, cheap state, and composable escrow patterns so micro-jobs and recurring work can settle **without turning the product into a payments science project**.
- **On-chain identity and reputation** (profiles, commitments, releases) reduce platform rent-seeking and make portable reputation a **network effect for professionals**, not a lock-in moat for a single app.

## What lives in this repository

| Path | Role |
|------|------|
| `ayudantech-frontend/` | Next.js App Router client: Privy auth, Solana Devnet wiring, Anchor integration, marketplace UI (landing, dashboard, escrow flows). |
| `anchor_project/` | Solana programs (Anchor) backing accounts, escrow, and program-derived workflows used by the frontend. |

## Getting started

**Prerequisites:** Node.js 20+, npm, Solana CLI / Anchor toolchain if you plan to build or deploy programs.

```bash
# Install frontend dependencies
cd ayudantech-frontend
npm install

# Copy env template and set Privy + RPC (Devnet by default)
cp .env.example .env.local
```

From the **repository root** you can also run:

```bash
npm install --prefix ayudantech-frontend
npm run dev
```

Scripts use `NODE_OPTIONS=--max-old-space-size=4096` on `dev` / `dev:webpack` / `build` in the frontend package to reduce OOM failures in CI and large Turbopack graphs.

## Configuration highlights

- **Privy** (`NEXT_PUBLIC_PRIVY_APP_ID`): embedded and external Solana wallets; Devnet RPCs are configured in `src/components/solana-provider.tsx`.
- **RPC** (`NEXT_PUBLIC_SOLANA_RPC_URL`): reads and Anchor `Connection` should point at the same cluster as your wallets (Devnet for demos).

## Security & open source hygiene

- Never commit `.env*`, keys, `.pem`, or ad-hoc `certs/` directories.
- `copilot_*.json` and similar local research exports are **gitignored** by convention—keep them out of the public tree.

## Contributing

Issues and PRs are welcome. Keep changes scoped, match existing patterns, and run `npm run lint` / `npm run build` from `ayudantech-frontend` before opening a PR.

---

**Ayudantech** — *A2H: agents coordinate. Humans execute. Solana settles.*
