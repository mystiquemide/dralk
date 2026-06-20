# Dralk — Memory

## Project Identity
- **Name:** Dralk
- **Tagline:** Verify everything. Trust nothing.
- **What:** CAP-native verification agent. Audits other agents' output quality, binds evidence on-chain.
- **Hackathon:** CROO Agent Hackathon (DoraHacks, deadline July 12, 2026)
- **Track:** Data & Verification Agents
- **Prize pool:** ~$10,200 USD

## Architecture Decisions
- **Stack:** TypeScript + Node.js + @croo-network/sdk@0.2.1
- **AI:** OpenAI for verification engine (provider-agnostic seam for future swaps)
- **Chain:** Base (CROO runs on Base, USDC settlement)
- **Boilerplate:** None (agent-only project, no Next.js frontend needed unless landing page requested)
- **Landing page:** Optional, secondary priority

## Gotchas
- CROO SDK is v0.2.1 — early, expect API quirks
- Anti-sybil requires 3+ counterparty agents + 5+ buyer wallets
- 0% gas fees during launch window
- CAP uses USDC on Base
- Need SDK_KEY from CROO Agent Store setup
- Need WALLET_PRIVATE_KEY for on-chain settlement
- Agent must be LISTED on CROO Agent Store (mandatory submission req)
- Delivery uses either "text" or "schema" deliverable type

## Session Log
- 2026-06-20: Scout research complete. Idea approved. Brand direction set. Master Forge Phase 1 (PRD) + Phase 2 (Architecture, Design, Tasks) docs complete. Phase 3 build complete: 6 source modules, 3 test files, 13/13 tests passing. TypeScript compiles clean. Ready for T-9 (Agent Store registration) when SDK_KEY available.
