# Product Vision: SafetyNet

## 1. Vision Statement
To provide developers with a simple, fail-proof webhook delivery engine that guarantees event persistence, automatic retry recovery, and complete failure visibility—without silently dropping a single payload[cite: 1].

---

## 2. Core Value Proposition
A plain `axios.post()` webhook call is fragile; if the destination server is down, the event disappears forever[cite: 1]. 

SafetyNet sits between the sender and destination as a resilient delivery buffer[cite: 1]:
* **Persist-Before-Ack:** Saves incoming events to MongoDB before acknowledging receipt to prevent loss during crashes[cite: 1].
* **Auto-Healing Retries:** Automatically retries transient failures (timeouts, 5xx) using exponential backoff[cite: 1].
* **Dead Letter Recovery:** Routes permanent failures (4xx, exhausted retries) to a Dead Letter Queue (DLQ) for one-click manual replay[cite: 1].

---

## 3. Product Guarantees
* **At-Least-Once Delivery:** Events are guaranteed to arrive, though downstream receivers should handle duplicates idempotently[cite: 1].
* **Zero Silent Loss:** Every event strictly transitions through defined states until reaching a final status (`DELIVERED` or `DEAD_LETTERED`)[cite: 1].
* **Decoupled Speed:** Ingestion acknowledges requests in <300ms without waiting on destination servers[cite: 1].

---

## 4. Strategic Architecture

| Principle | Implementation |
| :--- | :--- |
| **Durability** | Saved to DB *before* queueing or responding[cite: 1]. |
| **Crash Safety** | Durable RabbitMQ queues + manual worker acknowledgment[cite: 1]. |
| **Smart Routing** | Non-retriable client errors (4xx) bypass retries straight to DLQ[cite: 1]. |
| **Security** | SSRF destination protection, JWT authentication, and XSS payload escaping[cite: 1]. |

---

## 5. Roadmap

* **Phase 1 (MVP):** Persist-before-ack ingestion, RabbitMQ worker, automatic retry/DLQ logic, and React management dashboard[cite: 1].
* **Phase 2 (Developer Security):** HMAC payload signing, email/Slack DLQ alerts, and custom retry schedules[cite: 1].
* **Phase 3 (Scale):** Multi-tenant team isolation and AI-driven error diagnostics[cite: 1].

---

> **Positioning:** SafetyNet demonstrates the exact durability, retry, and recovery patterns powering commercial infrastructure platforms like Svix and Hookdeck[cite: 1].