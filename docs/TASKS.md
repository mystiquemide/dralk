# Dralk — Task Breakdown

## Dependency Graph
```
T-1 (scaffold)
 ├── T-2 (config)
 ├── T-3 (types)
 │    ├── T-4 (evidence)
 │    └── T-5 (verifier)
 └── T-6 (provider) ← depends on T-4, T-5
       └── T-7 (entry point) ← depends on T-6
             └── T-8 (integration test)
                   ├── T-9 (Agent Store listing)
                   ├── T-10 (README + diagram)
                   └── T-11 (demo video)
```

## Tasks

| ID | Task | Role | Depends On | Est. Time |
|----|------|------|-----------|-----------|
| T-1 | Project scaffolding (package.json, tsconfig, .gitignore, .env.example) | DEVOPS | None | 15 min |
| T-2 | Config module (env vars, validation, defaults) | BACKEND | T-1 | 15 min |
| T-3 | Types module (VerdictResult, AuditRequest, Finding, DeliverableResult) | BACKEND | T-1 | 10 min |
| T-4 | Evidence module (SHA-256 hashing, deliverable formatting) | BACKEND | T-3 | 20 min |
| T-5 | Verifier module (OpenAI integration, audit prompt, verdict parsing) | BACKEND | T-3 | 45 min |
| T-6 | Provider module (CAP agent client, event handling, lifecycle) | BACKEND | T-2, T-4, T-5 | 60 min |
| T-7 | Entry point (WebSocket loop, reconnect, graceful shutdown, logging) | BACKEND | T-6 | 30 min |
| T-8 | Manual integration test (commission order, verify end-to-end) | QA_TESTER | T-7 | 30 min |
| T-9 | CROO Agent Store registration (service listing, SDK key) | DEVOPS | T-8 | 20 min |
| T-10 | README + architecture diagram | DEVOPS | T-8 | 20 min |
| T-11 | Demo video script + recording | PM | T-8 | 2 hours |

**Total build time: ~5 hours** (excluding demo video production)

## Critical Path
T-1 → T-2 → (T-3 → T-4, T-3 → T-5) → T-6 → T-7 → T-8

## Risk Items
- **SDK_KEY availability:** Need to register on CROO Agent Store first. May require KYC/wallet setup.
- **Anti-sybil requirement:** Need 3+ counterparty agents interacting with Dralk. Plan test agents.
- **OpenAI API latency:** Verifier calls may exceed SLA window. Add timeout handling.
- **CROO SDK maturity:** v0.2.1 is early. Expect undocumented behaviors.

## Build Order
Execute T-1 through T-8 sequentially. T-9 and T-10 can be done in parallel after T-8. T-11 is the final deliverable.
