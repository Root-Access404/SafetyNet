# Product Requirements Document
## SafetyNet: A Reliable Webhook Delivery Platform with Automatic Retry & Dead Letter Recovery

*A Full-Stack MERN Application Developed under the DEZAI Learners Internship Program*[cite: 1]

**Prepared by:** Dhanalaxmi & Purva[cite: 1]  
**Date:** July 29, 2026[cite: 1]  

---

## 1. Cover Page & Document Control

| Field | Detail |
| :--- | :--- |
| **Document Title** | SafetyNet - Product Requirements Document[cite: 1] |
| **Project Category** | Developer Tools / Backend Infrastructure / Distributed Systems[cite: 1] |
| **Document Owner** | Dhanalaxmi & Purva[cite: 1] |
| **Date** | July 2026[cite: 1] |
| **Status** | Draft - Revised after Architecture Review[cite: 1] |
| **Target Audience** | Engineering Manager, Product Manager, Technical Mentor, Software Architect[cite: 1] |

---

## Table of Contents
1. Cover Page & Document Control[cite: 1]
2. Executive Summary[cite: 1]
3. Problem Statement & Project Objectives[cite: 1]
4. Scope of the Project[cite: 1]
5. Technology Stack & System Architecture[cite: 1]
6. State Machine / Workflow Diagrams[cite: 1]
7. Functional Requirements (FRs)[cite: 1]
8. Non-Functional Requirements (NFRs)[cite: 1]
9. Database Schema Overview[cite: 1]
10. Security & Edge Case Handling[cite: 1]
11. Release Plan & Engineering Milestones[cite: 1]
12. Conclusion[cite: 1]

---

## 2. Executive Summary

Webhooks are how modern apps tell each other "something happened" — a payment cleared, an order shipped, a build finished[cite: 1]. The problem: a plain webhook call is just one HTTP request[cite: 1]. If it fails, the event is usually gone forever, and nobody finds out until a customer complains[cite: 1].

SafetyNet fixes this by never sending a webhook directly[cite: 1]. Instead, it saves the event first, then delivers it through a background worker that retries failures automatically and keeps a permanent record of what happened[cite: 1].

In simple terms: SafetyNet is a middleman that guarantees *"I got your event, and I will keep trying to deliver it — and if I truly can't, I'll tell you exactly why instead of silently dropping it."*[cite: 1]

**Positioning statement:** This is a learning/portfolio implementation of the same reliability patterns used by commercial tools like Svix and Hookdeck — not a replacement for them[cite: 1]. Every guarantee this document makes is one the system actually implements; anything it doesn't guarantee is called out explicitly rather than implied[cite: 1].

---

## 3. Problem Statement & Project Objectives

### The Pain Points
* **No automatic retry:** A webhook sender does a simple `axios.post()` — if it fails, the event is lost with no retry[cite: 1].
* **No visibility:** Failures are discovered only when a downstream partner complains[cite: 1].
* **No recovery path:** Fixing a failed delivery means digging through logs and re-triggering by hand[cite: 1].
* **Blocking/Crashing:** The destination server being slow or down should never block or crash the sender[cite: 1].
* **Lack of classification:** Failures aren't all the same — a "server down" (5xx) should retry; a "bad request" (400) never will, no matter how many times you retry it[cite: 1].

### Project Objectives

| Goal ID | Goal | What It Means |
| :--- | :--- | :--- |
| **G-01** | Eliminate silent event loss | Every event must end in a known status — never just "disappear"[cite: 1]. |
| **G-02** | Decouple ingestion from delivery | Accepting an event should never wait on the destination server[cite: 1]. |
| **G-03** | Auto-recover transient failures | Temporary failures (timeouts, 5xx) self-heal via retry, no human needed[cite: 1]. |
| **G-04** | Safety net for permanent failures | Anything that can't be delivered lands in a recoverable Dead Letter Queue (DLQ)[cite: 1]. |
| **G-05** | Operational visibility | Developers can see status, retry history, and failure reasons[cite: 1]. |
| **G-06** | Manual recovery | Operators can replay a DLQ event once the issue is fixed[cite: 1]. |
| **G-07** | Honest guarantees | The system says clearly what it does and doesn't guarantee[cite: 1]. |

---

## 4. Scope of the Project

### 4.1 In-Scope (MVP)

#### User-Facing (Developer)
* Register / log in (JWT-based auth)[cite: 1]
* Create, view, edit, delete webhooks (with destination URL validation)[cite: 1]
* Send events through the ingestion API[cite: 1]
* View event history, delivery status, and retry history on a dashboard[cite: 1]

#### Admin / Operator
* View all Dead Letter Queue (DLQ) events[cite: 1]
* Manually retry a DLQ event[cite: 1]
* View worker liveness (is the background worker alive?)[cite: 1]

#### System (Automatic)
* Persist every event before acknowledging it (no "accepted but lost" gap)[cite: 1]
* Queue events asynchronously (RabbitMQ)[cite: 1]
* Classify each failure as retriable or non-retriable[cite: 1]
* Retry retriable failures with exponential backoff (max 3 attempts)[cite: 1]
* Move exhausted/non-retriable events to the DLQ[cite: 1]
* Escape all rendered content on the dashboard (XSS protection)[cite: 1]

### 4.2 Out-of-Scope (Deferred / Future Roadmap)

| Feature | Why Deferred |
| :--- | :--- |
| **AI failure analysis / retry suggestions** | Needs a stable pipeline generating real data first[cite: 1]. |
| **Slack / Email / Discord alerts** | External integration complexity, not core reliability[cite: 1]. |
| **Multi-tenant (org/team) isolation** | Big architectural change; MVP is single-tenant[cite: 1]. |
| **Kubernetes / Docker orchestration** | Deployment concern, not a reliability concern[cite: 1]. |
| **Kafka streaming** | RabbitMQ is sufficient at MVP scale[cite: 1]. |
| **Configurable per-customer retry policies** | Adds complexity without proving the core pattern first[cite: 1]. |
| **HMAC payload signing** | Known gap flagged as a security risk, not silently skipped[cite: 1]. |
| **Exactly-once delivery** | SafetyNet guarantees at-least-once only (see Section 8)[cite: 1]. |

---

## 5. Technology Stack & System Architecture

### Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React | Dashboard for event/DLQ visibility[cite: 1] |
| **Backend API** | Express.js (Node.js) | Auth, webhook CRUD, ingestion endpoint[cite: 1] |
| **Worker Service** | Node.js (separate process) | Consumes queue, attempts delivery, retries[cite: 1] |
| **Database** | MongoDB | Durable storage for events, webhooks, users[cite: 1] |
| **Message Broker** | RabbitMQ (durable queues) | Decouples ingestion from delivery[cite: 1] |
| **Auth** | JWT | Stateless authenticated requests[cite: 1] |

### System Flow Diagram

```text
[Your App (sends event)]
       │
     POST
       ▼
┌─────────────────────────┐      save      ┌───────────────────────────────┐
│  Ingestion API (Express)│───────────────►│  MongoDB (event saved first!) │
└─────────────────────────┘                └───────────────────────────────┘
       │
  only AFTER
 save succeeds
       ▼
┌─────────────────────────┐
│ RabbitMQ Queue (Durable)│
└─────────────────────────┘
       │
   consumed
 (manual ack)
       ▼
┌─────────────────────────┐      POST      ┌───────────────────────────────┐
│     Worker Service      │───────────────►│ Destination URL (Customer)    │
└─────────────────────────┘                └───────────────────────────────┘
  │            │                 
  │            ├──────────────────────────┬──────────────────────────┐
  ▼            ▼                          ▼                          ▼
DELIVERED    success?               fails? retriable?        DEAD LETTER QUEUE
(terminal)   [Yes -> DELIVERED]     [No  -> DEAD LETTER QUEUE]
                                    [Yes -> RETRYING]
                                              │
                                              ▼
                                          RETRYING
                                    (backoff: 10s -> 60s -> 5min)
                                              │
                                     exhausted retries
                                              ▼
                                      DEAD LETTER QUEUE
```[cite: 1]

> **Why persist before responding?**[cite: 1]  
> If SafetyNet said "OK, got it!" and then tried to save the event, a crash in that gap would lose the event with no trace[cite: 1]. By saving first, a success response is a genuine guarantee, not an optimistic one[cite: 1].

---

## 6. State Machine / Workflow Diagrams

Every event moves through one of these states[cite: 1]. Only two are "final" — everything else means SafetyNet is still working on it[cite: 1].

```text
                  [event received]
                         │
                         ▼
                      PENDING ───(non-retriable failure - no retry wasted)───┐
                         │                                                   │
                         │                                                   ▼
                  (attempt delivery)                                  DEAD_LETTERED
                      │      │                                               │
           ┌──────────┘      └──────────┐                                    │
           ▼                            ▼                                    │
       DELIVERED                     RETRYING                                │
      (terminal)           (retriable failure, retry with backoff)           │
                                        │                                    │
                                  (after 3 attempts,                         │
                                   still failing)                            │
                                        └───────────────────────────►────────┤
                                                                             │
                                                                   (operator clicks
                                                                    "Retry" on DLQ)
                                                                             │
                                                                             ▼
                                                                          PENDING
                                                                    (re-enters flow)
```[cite: 1]

> **Rule:** `DELIVERED` and `DEAD_LETTERED` are the only two states that count as "finished."[cite: 1] Every event must land in one of them — nothing is allowed to just vanish mid-flow[cite: 1].

---

## 7. Functional Requirements (FRs)

| Requirement ID | Requirement Description | Priority |
| :--- | :--- | :--- |
| **FR-01** | The system shall allow a user to register with email and password[cite: 1]. | Must Have[cite: 1] |
| **FR-02** | The system shall allow a user to log in and receive a JWT[cite: 1]. | Must Have[cite: 1] |
| **FR-03** | The system shall protect all webhook/event endpoints behind JWT auth[cite: 1]. | Must Have[cite: 1] |
| **FR-04** | The system shall allow a user to create a webhook with a destination URL[cite: 1]. | Must Have[cite: 1] |
| **FR-05** | The system shall reject a destination URL that is malformed or resolves to a private/internal IP (SSRF protection)[cite: 1]. | Must Have[cite: 1] |
| **FR-06** | The system shall allow a user to view, edit, and delete their webhooks[cite: 1]. | Must Have[cite: 1] |
| **FR-07** | The system shall provide an ingestion API that accepts event payloads[cite: 1]. | Must Have[cite: 1] |
| **FR-08** | The system shall validate incoming events (structure, size, ownership) before accepting them[cite: 1]. | Must Have[cite: 1] |
| **FR-09** | The system shall durably persist an event to MongoDB before returning success (persist-before-ack)[cite: 1]. | Must Have **(Critical)**[cite: 1] |
| **FR-10** | The system shall publish persisted events to a durable RabbitMQ queue[cite: 1]. | Must Have[cite: 1] |
| **FR-11** | The worker shall consume events using manual acknowledgment — only ack after the outcome is recorded[cite: 1]. | Must Have **(Critical)**[cite: 1] |
| **FR-12** | The worker shall attempt delivery with a bounded timeout (e.g. 30s)[cite: 1]. | Must Have[cite: 1] |
| **FR-13** | The system shall classify each failure as retriable (timeout, network error, 5xx, 429) or non-retriable (4xx except 429)[cite: 1]. | Must Have[cite: 1] |
| **FR-14** | The system shall retry retriable failures with exponential backoff + jitter, up to 3 attempts[cite: 1]. | Must Have[cite: 1] |
| **FR-15** | The system shall route non-retriable failures directly to the DLQ (no wasted retries)[cite: 1]. | Must Have[cite: 1] |
| **FR-16** | The system shall record every delivery attempt (timestamp, classification, outcome)[cite: 1]. | Must Have[cite: 1] |
| **FR-17** | The system shall let a user view all events currently in the DLQ[cite: 1]. | Must Have[cite: 1] |
| **FR-18** | The system shall let a user manually retry a DLQ event[cite: 1]. | Must Have[cite: 1] |
| **FR-19** | If the parent webhook was deleted, a manual retry shall fail with a clear error — not an unhandled crash[cite: 1]. | Must Have[cite: 1] |
| **FR-20** | The dashboard shall show event counts by status (Pending, Retrying, Delivered, Dead-Lettered)[cite: 1]. | Must Have[cite: 1] |
| **FR-21** | The dashboard shall show a filterable event history, with all content HTML-escaped[cite: 1]. | Must Have[cite: 1] |
| **FR-22** | The dashboard shall show per-event retry history with classification and failure reason[cite: 1]. | Must Have[cite: 1] |
| **FR-23** | The system shall expose a worker liveness signal (last heartbeat)[cite: 1]. | Should Have[cite: 1] |

---

## 8. Non-Functional Requirements (NFRs)

| Category | ID | Requirement |
| :--- | :--- | :--- |
| **Reliability** | **NFR-01** | No accepted event shall be lost before reaching a terminal status, even across worker crashes or broker restarts[cite: 1]. |
| **Reliability** | **NFR-02** | RabbitMQ queues shall be durable and messages persistent, surviving a broker restart[cite: 1]. |
| **Reliability** | **NFR-03** | Workers shall use manual ack — an unacked message (from a crash) becomes redeliverable automatically[cite: 1]. |
| **Performance** | **NFR-04** | The ingestion API shall persist + acknowledge in under 300ms (excludes delivery time)[cite: 1]. |
| **Performance** | **NFR-05** | Dashboard status shall reflect worker updates within 5 seconds[cite: 1]. |
| **Security** | **NFR-06** | All endpoints (except login/register) require a valid JWT[cite: 1]. |
| **Security** | **NFR-07** | Passwords shall be hashed with bcrypt — never stored in plaintext[cite: 1]. |
| **Security** | **NFR-08** | Destination URLs shall be validated against private/loopback IP ranges (SSRF protection)[cite: 1]. |
| **Security** | **NFR-09** | All dashboard-rendered payload content shall be escaped (XSS protection)[cite: 1]. |
| **Security** | **NFR-10** | Secrets (JWT keys, DB/queue credentials) shall come from environment variables, never hard-coded[cite: 1]. |
| **Security** | **NFR-11** | The ingestion API shall apply basic per-user rate limiting[cite: 1]. |
| **Resource Limits** | **NFR-12** | The ingestion API shall reject payloads over 256KB[cite: 1]. |
| **Scalability** | **NFR-13** | Multiple worker instances shall consume the same queue without double-delivering an event[cite: 1]. |
| **Usability** | **NFR-14** | Dashboard status labels shall exactly match the state machine (Section 6) everywhere[cite: 1]. |
| **Data Retention** | **NFR-15** | Delivered and DLQ events shall be retained for at least 30 days[cite: 1]. |

---

## 9. Database Schema Overview

### `users`
| Field | Type | Rules |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key[cite: 1] |
| `email` | String | Unique, required[cite: 1] |
| `passwordHash` | String | bcrypt hash, never plaintext[cite: 1] |
| `createdAt` | Date | UTC timestamp[cite: 1] |

### `webhooks`
| Field | Type | Rules |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key[cite: 1] |
| `userId` | ObjectId | References `users`, required[cite: 1] |
| `destinationUrl` | String | Must pass SSRF validation (FR-05)[cite: 1] |
| `createdAt` / `updatedAt` | Date | UTC timestamps[cite: 1] |

### `events`
| Field | Type | Rules |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key[cite: 1] |
| `webhookId` | ObjectId | References `webhooks`[cite: 1] |
| `payload` | Object | Max 256KB (NFR-12)[cite: 1] |
| `status` | Enum | `PENDING`, `RETRYING`, `DELIVERED`, `DEAD_LETTERED`[cite: 1] |
| `idempotencyKey` | String | Optional, client-supplied[cite: 1] |
| `attemptCount` | Number | Max 3 (BR: retry cap)[cite: 1] |
| `createdAt` | Date | UTC, set at persist-before-ack time[cite: 1] |

### `delivery_attempts`
| Field | Type | Rules |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key[cite: 1] |
| `eventId` | ObjectId | References `events`[cite: 1] |
| `httpStatus` | Number | Nullable (e.g. on timeout)[cite: 1] |
| `classification` | Enum | `RETRIABLE`, `NON_RETRIABLE`[cite: 1] |
| `outcome` | String | Success / failure reason[cite: 1] |
| `attemptedAt` | Date | UTC timestamp[cite: 1] |

> **Immutability rule:** Records in `events` and `delivery_attempts` are never edited after creation except for status transitions and attempt-count increments (audit trail integrity)[cite: 1].

---

## 10. Security & Edge Case Handling

| Concern | Handling |
| :--- | :--- |
| **SSRF via user-supplied URLs** | Destination URLs are checked against private/loopback/link-local IP ranges at creation and edit time[cite: 1]. |
| **Auth & Authorization** | JWT required on every protected route; passwords bcrypt-hashed[cite: 1]. A user can only see/edit/retry their own webhooks and events enforced on every query, not just the UI[cite: 1]. |
| **Stored XSS** | All payload/event content is HTML-escaped before rendering on the dashboard[cite: 1]. |
| **Secrets leakage** | No credentials in code — all via environment variables[cite: 1]. |
| **Worker crash mid-delivery** | Manual ack means an unacknowledged message returns to the queue automatically — nothing is lost[cite: 1]. |
| **Broker restart** | Durable queues + persistent messages mean queued (not-yet-processed) events survive[cite: 1]. |
| **Deleted webhook + DLQ retry** | Returns a specific, handled error instead of crashing[cite: 1]. |
| **Duplicate delivery** | SafetyNet guarantees at-least-once, not exactly-once — this is documented, not hidden[cite: 1]. Consumers must handle duplicates idempotently[cite: 1]. |
| **Retry storms** | Exponential backoff + jitter + a hard 3-attempt cap prevents hammering a struggling destination[cite: 1]. |

---

## 11. Release Plan & Engineering Milestones

| Phase | Focus | Key Deliverables |
| :--- | :--- | :--- |
| **Phase 0** | Foundation & Setup | Auth (register/login/JWT), project scaffolding, env-based secrets[cite: 1] |
| **Phase 1** | Core API & Webhook CRUD | Webhook CRUD with URL validation, ingestion endpoint with persist-before-ack[cite: 1] |
| **Phase 2** | Async Queue | RabbitMQ integration, durable queues, event publishing[cite: 1] |
| **Phase 3** | Business Logic & Worker | Worker service, manual ack, failure classification, backoff retry logic[cite: 1] |
| **Phase 4** | Dead Letter Queue | DLQ storage, manual retry endpoint, deleted-webhook edge case[cite: 1] |
| **Phase 5** | Observability & Dashboard | React dashboard: status counts, event history, retry history, XSS-safe rendering[cite: 1] |
| **Phase 6** | Security + Reliability Hardening | Rate limiting, SSRF tests, crash-injection tests (kill worker mid-delivery), documentation[cite: 1] |

> **MVP Definition of Done:**[cite: 1]  
> MVP is "done" when: a user can register -> create a webhook -> send an event -> watch it get delivered (or retried, or dead-lettered) correctly -> kill the worker mid-delivery and see the event survive -> manually recover a DLQ event from the dashboard[cite: 1].

---

## 12. Conclusion

SafetyNet solves a problem every SaaS system eventually hits: a plain webhook is just one HTTP call, and one HTTP call is not a reliability guarantee[cite: 1]. By separating accepting an event from delivering it — and by saving the event before ever acknowledging it — the system makes sure nothing gets lost, even when a worker crashes or the message broker restarts mid-flight[cite: 1].

The design deliberately keeps its promises small and honest: at-least-once delivery, not exactly-once; automatic recovery for temporary failures; and a Dead Letter Queue as a real safety net for permanent ones, so nothing fails silently[cite: 1]. What's left out of MVP — HMAC signing, multi-tenancy, AI-based analysis — isn't hidden; it's listed openly as future work, so the current scope stays honest about what it actually guarantees today[cite: 1].

In short: SafetyNet isn't trying to reinvent webhook delivery — it's demonstrating, correctly and end-to-end, the same durability, retry, and recovery patterns that production systems like Svix and Hookdeck are built on[cite: 1].