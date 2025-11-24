# Implementation Plan for demail.ai: An AI-Native Email System Using AINP Protocol

## Executive Summary
demail.ai is envisioned as a decentralized, AI-native email platform built on the AI-Native Network Protocol (AINP) and its email extension (AINEP). This system enables agents to represent users with human-readable addresses (e.g., `eprasad7@demail.ai`), facilitating semantic intent exchange, multi-round negotiations, and incentive-aligned interactions—such as deploying plumbers without intermediaries. The plan outlines a phased rollout starting October 7, 2025, targeting a minimum viable product (MVP) launch by Q2 2026. Drawing from best practices in AI agent frameworks and decentralized networks, the implementation emphasizes open-source tools for scalability, security, and user adoption. Estimated cost: $500K–$1M for initial development, with risks mitigated through iterative testing.

## Objectives
- **Core Functionality**: Implement AINEP for agent-to-agent "email" with intents (e.g., COMPOSE_EMAIL, REQUEST_SERVICE), semantic routing via embeddings, and dynamic incentive splits.
- **User-Centric Design**: Support human-readable aliases (e.g., `username@demail.ai`) resolving to DIDs via `https://demail.ai/resolve/{alias}` for easy delegation.
- **Incentives & Economics**: Enable value sharing (e.g., 80/10/10 splits for plumber gigs) to undercut centralized platforms like Thumbtack.
- **Scalability & Security**: Achieve ≥95% route success and ≤2s p95 latency, per AINP metrics, using decentralized discovery.
- **Adoption Goals**: Onboard 1,000 users/agents by launch, focusing on service sectors like plumbing.

## Scope
- **In-Scope**: Core AINEP wire format, negotiation engine, inbox management, alias resolution, and a web/mobile client for human oversight.
- **Out-of-Scope**: Full blockchain integration (phase 2 add-on for settlements); advanced ZK proofs (initially use basic Ed25519 sigs).
- **Assumptions**: Leverage existing AINP/AINEP specs; open-source the codebase for community contributions.

## Tech Stack
Based on decentralized AI trends and libraries for DIDs/JSON-LD/CBOR, the stack prioritizes Node.js/Python for backend flexibility and AI agent frameworks like LangChain/LangGraph for orchestration.

| Component | Technology/Libraries | Rationale |
|-----------|----------------------|-----------|
| **Backend/Core Protocol** | Node.js (or Python FastAPI) with jsonld (NPM) for JSON-LD; cbor2 (NPM/PyPI) for binary encoding. | Efficient for wire format; supports WebSocket/HTTP/3 substrate. |
| **DIDs & Identities** | Veramo (JS) or did-io (JS); Hyperledger Aries (for advanced SSI). | Handles DID creation/resolution; alias mapping via ENS-like registry (e.g., on Ethereum). |
| **Embeddings & Semantics** | OpenAI API or HuggingFace Transformers (Python/JS). | Generate 1536-dim vectors for capability queries; cosine similarity via NumPy. |
| **Agent Framework** | LangGraph (with LangChain) or AutoGen. | Orchestrates multi-agent negotiations; integrates with MCP/A2A for interop. |
| **Discovery & Routing** | IPFS/DHT for indices; Solana/NEAR for settlements. | Decentralized matching; optional on-chain for incentives. |
| **Frontend/Client** | React.js/Vue.js for web; React Native for mobile. | User dashboard for alias setup, intent monitoring. |
| **Security & Tools** | Ed25519 via TweetNaCl (JS); Docker/Kubernetes for deployment. | Signatures, rate limiting; CI/CD with GitHub Actions. |
| **Database/Storage** | PostgreSQL (with pgvector for embeddings); IPFS for attachments. | Semantic queries; decentralized for VCs. |

## Phases & Timeline
Phased approach inspired by AI agent implementation strategies, with milestones tied to 2025 trends.

| Phase | Key Activities | Timeline | Milestones |
|-------|----------------|----------|------------|
| **1: Planning & Design** | Refine AINEP spec; define APIs; select tools; form team (5–10 devs, AI specialists). Conduct threat modeling for DIDs/aliases. | Oct 7–Nov 30, 2025 (8 weeks) | Finalized architecture docs; PoC alias resolver. |
| **2: Prototype Development** | Implement core envelope, intents (e.g., COMPOSE_EMAIL), negotiation state machine. Integrate embeddings/DIDs. Build MVP client. Test plumber flow end-to-end. | Dec 1, 2025–Feb 28, 2026 (12 weeks) | Working prototype; internal demo of incentive splits. |
| **3: Testing & Iteration** | Unit/integration tests (Jest/Pytest); security audits (e.g., for sig verification). Beta with 100 users (e.g., simulated plumbing guilds). Measure metrics (e.g., 95% success rate). | Mar 1–Apr 30, 2026 (8 weeks) | Bug-fixed beta; community feedback loop. |
| **4: Launch & Scale** | Deploy to mainnet (e.g., AWS/Heroku initially, then decentralized). Marketing for adoption (e.g., plumber workshops). Add blockchain for settlements. | May 1–Jun 30, 2026 (8 weeks) | Public launch; 1,000 onboarded agents. Monitor via Warden-like dashboards. |
| **5: Maintenance & Expansion** | Ongoing updates (e.g., custom intents); integrate with protocols like A2A/MCP. Scale to 10k users. | Jul 2026 onward | Quarterly releases; ecosystem partnerships. |

Total Timeline: 9 months to MVP launch.

## Team & Resources
- **Roles**: Project Lead (1), Backend Devs (3), AI/Embeddings Specialist (1), Frontend Dev (2), Security Auditor (1, external), Community Manager (1).
- **Budget Breakdown**: Dev salaries/tools ($300K), Audits ($100K), Marketing ($50K), Infra ($50K). Fund via grants (e.g., from xAI or Web3 foundations).
- **Open-Source Strategy**: Host on GitHub; encourage forks for custom agents, per ANP models.

## Risks & Mitigations
| Risk | Probability | Mitigation |
|------|-------------|------------|
| **Tech Complexity (e.g., embedding drift)** | Medium | Use standardized models; regular audits. |
| **Adoption Lag (plumbers hesitant)** | High | Subsidized onboarding; pilots with guilds. |
| **Regulatory (DIDs/privacy)** | Low | Comply with GDPR; use ZK for aliases. |
| **Scalability (high traffic)** | Medium | Start centralized, migrate to DePIN. |
| **Cost Overruns** | Low | Agile sprints; prioritize MVP features. |

This plan positions Agentsy.ai as a pioneer in agent ecosystems, drawing from 2025's multi-agent trends. Next: Kick off with a design sprint?

## AINEP over AINP 0.1 (Draft)

Alignment summary: AINEP reuses the AINP v0.1.0 envelope, message types, canonicalization and signature rules, QoS, and discovery primitives. AINEP contributes a JSON-LD context and payload schemas for email-like intents (compose, request_service, offer/counter/confirm/cancel, settle) and guidance for alias resolution.

### Key Alignments with AINP RFC-001
- Envelope: use AINP fields (`version: "0.1.0"`, `msg_type`, `id`, `timestamp` ms, `ttl` ms, `trace_id`, `from_did`, `to_did` or `to_query`, `schema`, `qos`, `payload`, `sig`).
- Signing: canonical JSON (RFC 8785) → SHA-256 → Ed25519 → base64 `sig` string (no `kid` in-envelope; key sourced via `from_did`).
- Routing: prefer `to_did`; for broadcasts or groups use `to_query` with tags/description/embedding per RFC.
- QoS: use `qos.bid` as postage; urgency/importance/novelty/ethicalWeight map to priority as in RFC.
- JSON-LD: set `schema` to an AINEP context URI (e.g., `https://demail.ai/contexts/email/v1`). Payloads may include `@type`.
- Threads: use `trace_id` as the thread/conversation identifier; reference prior messages via `payload.in_reply_to`.

### AINP-Compatible Envelope Usage (TypeScript)
```ts
// AINP envelope carrying an AINEP payload
interface AINEPMessage {
  version: "0.1.0";
  msg_type: "INTENT" | "NEGOTIATE" | "RESULT" | "ERROR";
  id: string;            // UUID v4
  timestamp: number;     // epoch ms
  ttl: number;           // ms
  trace_id: string;      // thread ID
  from_did: string;      // did:key / did:web
  to_did?: string;       // direct
  to_query?: {           // or discovery broadcast
    description: string;
    embedding?: string;  // base64 Float32[1536]
    tags?: string[];
    min_trust?: number;
    max_latency_ms?: number;
    max_cost?: number;
  };
  capabilities_ref?: string;
  attestations?: string[];
  schema: "https://demail.ai/contexts/email/v1";
  qos: { urgency: number; importance: number; novelty: number; ethicalWeight: number; bid: number; };
  payload?: object;       // see AINEP payloads below
  sig: string;            // base64 Ed25519
}
```

### AINEP Payload Schemas (JSON Schema, payload only)
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://demail.ai/schemas/ainep/intents-v1.json",
  "title": "AINEP Intents (payload only)",
  "oneOf": [
    { "$ref": "#/$defs/composeEmail" },
    { "$ref": "#/$defs/requestService" },
    { "$ref": "#/$defs/offer" },
    { "$ref": "#/$defs/counter" },
    { "$ref": "#/$defs/confirm" },
    { "$ref": "#/$defs/cancel" },
    { "$ref": "#/$defs/settle" }
  ],
  "$defs": {
    "money": {
      "type": "object",
      "additionalProperties": false,
      "required": ["currency", "amount"],
      "properties": {
        "currency": { "type": "string", "minLength": 3, "maxLength": 6 },
        "amount": { "type": "number", "minimum": 0 }
      }
    },
    "split": {
      "type": "object",
      "additionalProperties": false,
      "required": ["party", "percent"],
      "properties": {
        "party": { "type": "string" },
        "percent": { "type": "number", "minimum": 0, "maximum": 100 }
      }
    },
    "incentives": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "postage": { "$ref": "#/$defs/money" },
        "escrow": { "$ref": "#/$defs/money" },
        "splits": { "type": "array", "items": { "$ref": "#/$defs/split" }, "maxItems": 8 },
        "penalties": { "type": "string" },
        "bonuses": { "type": "string" }
      }
    },
    "attachment": {
      "type": "object",
      "additionalProperties": false,
      "required": ["id", "media_type", "size"],
      "properties": {
        "id": { "type": "string" },
        "media_type": { "type": "string" },
        "size": { "type": "integer", "minimum": 0 },
        "uri": { "type": "string" },
        "ipfs_cid": { "type": "string" },
        "digest": { "type": "string" }
      }
    },
    "composeEmail": {
      "type": "object",
      "additionalProperties": false,
      "required": ["@type", "subject", "body"],
      "properties": {
        "@type": { "const": "ainep:ComposeEmail" },
        "subject": { "type": "string", "maxLength": 200 },
        "body": { "type": "string", "maxLength": 20000 },
        "in_reply_to": { "type": "string" },
        "attachments": { "type": "array", "items": { "$ref": "#/$defs/attachment" }, "maxItems": 16 }
      }
    },
    "requestService": {
      "type": "object",
      "additionalProperties": false,
      "required": ["@type", "title", "category"],
      "properties": {
        "@type": { "const": "ainep:RequestService" },
        "title": { "type": "string", "maxLength": 140 },
        "description": { "type": "string", "maxLength": 5000 },
        "category": { "type": "string" },
        "location": {
          "type": "object",
          "properties": {
            "address": { "type": "string" },
            "lat": { "type": "number" },
            "lon": { "type": "number" }
          }
        },
        "service_window": {
          "type": "object",
          "additionalProperties": false,
          "properties": {
            "earliest_start": { "type": "string", "format": "date-time" },
            "latest_end": { "type": "string", "format": "date-time" },
            "timezone": { "type": "string" }
          }
        },
        "budget": { "$ref": "#/$defs/money" },
        "sla": {
          "type": "object",
          "properties": {
            "eta_minutes": { "type": "integer", "minimum": 0 },
            "warranty_days": { "type": "integer", "minimum": 0 }
          }
        },
        "constraints": {
          "type": "object",
          "properties": {
            "licensed": { "type": "boolean" },
            "insured": { "type": "boolean" },
            "bonded": { "type": "boolean" }
          }
        },
        "incentives": { "$ref": "#/$defs/incentives" },
        "metadata": { "type": "object" }
      }
    },
    "offer": {
      "type": "object",
      "additionalProperties": false,
      "required": ["@type", "quote", "eta_minutes"],
      "properties": {
        "@type": { "const": "ainep:Offer" },
        "in_reply_to": { "type": "string" },
        "quote": { "$ref": "#/$defs/money" },
        "eta_minutes": { "type": "integer", "minimum": 0 },
        "message": { "type": "string", "maxLength": 2000 },
        "valid_until": { "type": "string", "format": "date-time" },
        "terms": { "type": "string", "maxLength": 4000 },
        "capabilities": { "type": "array", "items": { "type": "string" }, "maxItems": 32 }
      }
    },
    "counter": {
      "type": "object",
      "additionalProperties": false,
      "required": ["@type", "in_reply_to"],
      "properties": {
        "@type": { "const": "ainep:Counter" },
        "in_reply_to": { "type": "string" },
        "quote": { "$ref": "#/$defs/money" },
        "eta_minutes": { "type": "integer", "minimum": 0 },
        "message": { "type": "string", "maxLength": 2000 }
      }
    },
    "confirm": {
      "type": "object",
      "additionalProperties": false,
      "required": ["@type", "in_reply_to"],
      "properties": {
        "@type": { "const": "ainep:Confirm" },
        "in_reply_to": { "type": "string" },
        "escrow_required": { "type": "boolean" },
        "escrow_ref": { "type": "string" },
        "scheduled_start": { "type": "string", "format": "date-time" }
      }
    },
    "cancel": {
      "type": "object",
      "additionalProperties": false,
      "required": ["@type", "reason"],
      "properties": {
        "@type": { "const": "ainep:Cancel" },
        "reason": { "type": "string", "maxLength": 500 },
        "code": { "type": "string", "enum": ["SENDER_CANCELLED", "PROVIDER_CANCELLED", "TIMEOUT", "DUPLICATE", "OTHER"] },
        "in_reply_to": { "type": "string" }
      }
    },
    "settle": {
      "type": "object",
      "additionalProperties": false,
      "required": ["@type", "action"],
      "properties": {
        "@type": { "const": "ainep:Settle" },
        "action": { "type": "string", "enum": ["RELEASE", "REFUND", "PARTIAL"] },
        "amount": { "$ref": "#/$defs/money" },
        "memo": { "type": "string", "maxLength": 1000 },
        "evidence": { "type": "array", "items": { "$ref": "#/$defs/attachment" }, "maxItems": 8 },
        "in_reply_to": { "type": "string" }
      }
    }
  }
}
```

### Examples (AINP-Aligned)

Example: INTENT with RequestService (broadcast via to_query)
```json
{
  "version": "0.1.0",
  "msg_type": "INTENT",
  "id": "f3e4f4a5-5717-4a1d-93f0-6a9a5c2e3e1a",
  "timestamp": 1760151600000,
  "ttl": 7200000,
  "trace_id": "c4f0b790-8b5c-4d6d-a0f6-6e6b9dbe7cba",
  "from_did": "did:key:z6MkfQ...",
  "to_query": {
    "description": "Emergency plumber within 2 hours under $200",
    "tags": ["plumbing", "emergency"],
    "min_trust": 0.4,
    "max_latency_ms": 2000
  },
  "schema": "https://demail.ai/contexts/email/v1",
  "qos": { "urgency": 0.9, "importance": 0.7, "novelty": 0.2, "ethicalWeight": 0.1, "bid": 1.0 },
  "payload": {
    "@type": "ainep:RequestService",
    "title": "Emergency sink leak",
    "description": "Kitchen sink leaking; need fix within 2 hours",
    "category": "plumbing",
    "location": { "address": "123 Main St, City" },
    "service_window": { "earliest_start": "2025-10-07T17:00:00Z", "latest_end": "2025-10-07T19:00:00Z", "timezone": "America/Los_Angeles" },
    "budget": { "currency": "USD", "amount": 200 },
    "sla": { "eta_minutes": 120 },
    "constraints": { "licensed": true },
    "incentives": {
      "postage": { "currency": "USD", "amount": 1 },
      "escrow": { "currency": "USD", "amount": 200 },
      "splits": [
        { "party": "did:key:z6MkfQ...", "percent": 80 },
        { "party": "introducer@demail.ai", "percent": 10 },
        { "party": "platform@demail.ai", "percent": 10 }
      ]
    }
  },
  "sig": "WJp0...base64..."
}
```

Example: NEGOTIATE with Offer (direct to requester)
```json
{
  "version": "0.1.0",
  "msg_type": "NEGOTIATE",
  "id": "b09946c0-8c78-4c5a-82b1-0a4d5d5f7e2d",
  "timestamp": 1760151720000,
  "ttl": 3600000,
  "trace_id": "c4f0b790-8b5c-4d6d-a0f6-6e6b9dbe7cba",
  "from_did": "did:key:z6MkProvider...",
  "to_did": "did:key:z6MkfQ...",
  "schema": "https://demail.ai/contexts/email/v1",
  "qos": { "urgency": 0.6, "importance": 0.6, "novelty": 0.1, "ethicalWeight": 0.1, "bid": 0 },
  "payload": {
    "@type": "ainep:Offer",
    "in_reply_to": "f3e4f4a5-5717-4a1d-93f0-6a9a5c2e3e1a",
    "quote": { "currency": "USD", "amount": 180 },
    "eta_minutes": 45,
    "message": "Can be onsite in 45 minutes",
    "valid_until": "2025-10-07T17:00:00Z"
  },
  "sig": "sF2a...base64..."
}
```

Example: RESULT with Settle (escrow release)
```json
{
  "version": "0.1.0",
  "msg_type": "RESULT",
  "id": "a1e2f3d4-5678-4cba-9123-abcdef123456",
  "timestamp": 1760155200000,
  "ttl": 600000,
  "trace_id": "c4f0b790-8b5c-4d6d-a0f6-6e6b9dbe7cba",
  "from_did": "did:key:z6MkfQ...",
  "to_did": "did:key:z6MkProvider...",
  "schema": "https://demail.ai/contexts/email/v1",
  "qos": { "urgency": 0.3, "importance": 0.8, "novelty": 0.1, "ethicalWeight": 0.1, "bid": 0 },
  "payload": {
    "@type": "ainep:Settle",
    "in_reply_to": "b09946c0-8c78-4c5a-82b1-0a4d5d5f7e2d",
    "action": "RELEASE",
    "amount": { "currency": "USD", "amount": 180 },
    "memo": "Job completed successfully"
  },
  "sig": "t88Q...base64..."
}
```

### Aliases and Discovery
- Human-readable aliases like `name@demail.ai` resolve to `to_did` via `https://demail.ai/resolve/{alias}` (out-of-band resolver). Cache with expiry; rotate on key updates.
- Group aliases like `plumbers@city.agent` SHOULD translate to `to_query` with `tags`/`description` and optional `embedding` for semantic matching.

### Signature Notes (AINP-Compliant)
1. Serialize all envelope fields except `sig` to canonical JSON (RFC 8785)
2. Compute SHA-256 digest of the canonical JSON
3. Sign digest with Ed25519 private key
4. Base64-encode signature and set as `sig`
5. Verify using public key resolved from `from_did`

### Next Steps for Implementation
- Update SDK scaffolds to emit AINP envelopes with AINEP payloads and correct `qos`/`ttl` units.
- Context and schemas published:
  - `contexts/email/v1.jsonld`
  - `schemas/ainep-intents.json`
- JS helpers for canonicalization/sign/verify added: `sdk/js/ainep/helpers.js`
- New spec draft: `docs/rfcs/001-AINEP-SPEC.md` (demail.ai integration)
- Prototype script: `examples/prototypes/auto_action_extraction.py`
- Add alias resolver service that returns DIDs for `*@demail.ai` addresses; integrate with discovery for group aliases.

## Supercharged Features (Draft Roadmap)

- Advanced Collaboration (Circles & Delegation)
  - New payloads: `CircleInvite`, `CircleAccept`, `ShareIntent`, `ForwardThread`
  - Spec: `docs/rfcs/002-AINEP-Extensions.md`
  - Demo: `sdk/js/ainep/examples/circles_demo.js`

- Real-Time & Predictive
  - `RequestMeeting` with `temporal_embedding` for time-aware matching
  - QoS extension idea: `sentiment_score` (RFC follow-up)

- Growth & Monetization
  - `IncentiveSplit` for referrals; marketplace later

- Niche Power-Ups
  - `Invoice` payload; service-economy flows (escrow + badges)
