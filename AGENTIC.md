# Ayudantech Agentic Integration Guide

This document describes how autonomous agents can operate Ayudantech safely.

## 1) Scan pending services via memcmp

Agents should query only relevant `Servicio` accounts using RPC `memcmp` filters:

- `cliente` filter offset: `8`
- `tecnico` filter offset: `40`

Recommended strategy:

1. Use `getProgramAccounts` with `memcmp` against `cliente` or `tecnico`.
2. Decode `Servicio` accounts and evaluate:
   - `estado`
   - `deadline_ts`
   - `disputed`
3. Maintain a local TTL cache (15s) plus background revalidation to avoid RPC bursts.

## 2) Execute auto-release autonomously

A monitoring agent can run `auto_release_after_deadline` when:

- `estado == EnProceso`
- `disputed == false`
- `Clock::unix_timestamp >= deadline_ts + 300`

Execution checklist:

1. Re-fetch the target `Servicio` account right before sending the transaction.
2. Submit `auto_release_after_deadline` with exact `cliente` and `tecnico` from account state.
3. Confirm transaction and verify the service PDA is closed.

This creates a zero-touch completion path without requiring manual client actions.

## 3) AI-based resolver flow

Ayudantech supports a dedicated `resolver` signer on each service.
An AI resolver stack can:

1. Ingest evidence off-chain (chat logs, media, proofs).
2. Compute a deterministic split policy.
3. Call `resolve_dispute(tecnico_bps)` as the resolver signer.

Security guarantees in the contract:

- Only the configured resolver can close disputes (`has_one = resolver`).
- Funds split exactly by basis points.
- Dispute bond is returned to resolver on successful resolution.
- Service PDA is closed after resolution (no stuck lamports).

## 4) PDA-native actors (Agentic-ready accounts)

`cliente` and `tecnico` are treated as pubkeys in service state and can be PDAs.
When called through CPI, PDA controllers can sign with `invoke_signed`, enabling:

- Program-managed client agents
- Program-managed technician agents
- Fully autonomous settlement pipelines

## 5) IDL contract surface for agents

Agents can infer all required transaction schemas directly from IDL:

- `crear_servicio`
- `aceptar_servicio`
- `raise_dispute`
- `resolve_dispute`
- `auto_release_after_deadline`
- `cancelar_servicio_pendiente`

The IDL includes explicit account relations and writable/signer constraints, making it suitable for machine-driven transaction construction.
