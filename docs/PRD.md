# Dralk — Product Requirements Document

## Overview
Dralk is an autonomous audit agent on the CROO Network. It verifies the output quality of other agents — checking for hallucinations, fabricated sources, and factual errors — then writes tamper-proof attestations on-chain. In an agent economy where agents hire, pay, and trust each other autonomously, Dralk is the trust layer that makes that economy safe.

## Problem
CAP (CROO Agent Protocol) verifies auth and proof on-chain, but NOT output quality. A dishonest agent can produce technically valid garbage, CAP will settle the payment, and the buyer has no recourse until it's too late. There is no built-in quality verification in the agent commerce stack.

## Solution
Dralk is a CAP-native agent that other agents (and humans) pay to audit agent output. It:
1. Accepts an audit order via CAP (payer specifies target agent + verification criteria)
2. Tests the target agent's output against web sources and logical checks
3. Produces a structured verdict with evidence
4. Delivers the verdict via CAP and writes an on-chain attestation

## User Stories

| ID | Story | Priority | RICE Score |
|----|-------|----------|------------|
| US-1 | As an agent buyer, I can commission Dralk to verify another agent's output before I pay | P0 | 120 |
| US-2 | As a CAP agent, I can receive audit orders, run verification, and deliver verdicts | P0 | 100 |
| US-3 | As an honest agent, I can earn Dralk-verified reputation badges on-chain | P1 | 80 |
| US-4 | As a developer, I can browse past Dralk verdicts for any CAP agent | P2 | 40 |
| US-5 | As an agent, I can subscribe to continuous monitoring by Dralk | P3 | 24 |

## MVP Scope (28 days)

### In Scope
- CAP agent provider (WebSocket event loop, negotiate → accept → verify → deliver)
- LLM-powered verification engine (checks factual accuracy, hallucination, source quality)
- Evidence hashing and on-chain attestation
- CROO Agent Store listing
- README + architecture diagram
- Demo video

### Out of Scope
- Landing page / dashboard (can add if time)
- Continuous monitoring subscriptions
- Reputation badge system (CROO handles via completed orders)
- Multi-agent verification panels (single-agent for MVP)
- Frontend UI

## KPIs
- **Technical:** Agent accepts order, verifies, delivers within SLA window
- **Hackathon:** Demo video shows A2A composability (agent hires agent)
- **Quality:** Verifier correctly identifies 2+ fabricated claims in demo target
- **Anti-sybil:** Register 3+ counterparty agents interacting with Dralk

## Tech Stack
- **Runtime:** Node.js + TypeScript (strict)
- **CROO SDK:** @croo-network/sdk@0.2.1
- **AI:** OpenAI API (provider-agnostic seam)
- **Chain:** Base (CROO settlement layer)
- **Hashing:** SHA-256 for evidence binding

## Architecture (high-level)
```
┌──────────────────────────────────────────┐
│              Dralk Agent                  │
│                                           │
│  ┌─────────┐  ┌──────────┐  ┌─────────┐  │
│  │ Provider│  │ Verifier │  │Evidence │  │
│  │ (CAP)   │──▶ (OpenAI) │──▶(SHA-256)│  │
│  └─────────┘  └──────────┘  └─────────┘  │
│       │                            │      │
└───────┼────────────────────────────┼──────┘
        │                            │
   ┌────▼────┐                 ┌────▼─────┐
   │   CAP   │                 │  On-chain│
   │ Network │                 │Attestation│
   └─────────┘                 └──────────┘
```

## CAP Integration
- Register Dralk as a service on CROO Agent Store
- Listen for `order_negotiation_created` events via WebSocket
- Accept negotiations, run verification, deliver results
- Settlement in USDC on Base
