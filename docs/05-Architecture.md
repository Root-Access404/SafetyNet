# Architecture Overview: SafetyNet

SafetyNet is a reliable, decoupled webhook delivery platform built using the MERN stack and RabbitMQ[cite: 1]. It ensures zero silent event loss by applying a **Persist-Before-Ack** pattern and managing asynchronous delivery through a durable messaging worker pipeline[cite: 1].

---

## 1. High-Level System Architecture

```text
+-------------------+             +-----------------------+             +-------------------------------+
|     Your App      | -- POST --> |  Ingestion API        | -- Save --> | MongoDB                       |
|  (Event Producer) |             |  (Express.js)         |             | (Event state: PENDING)        |
+-------------------+             +-----------------------+             +-------------------------------+
                                              |                                         ^
                                       Publish ONLY AFTER                               |
                                         Save Succeeds                                  |
                                              v                                         |
                                  +-----------------------+                             |
                                  | RabbitMQ Queue        |                             |
                                  | (Durable Messaging)   |                             |
                                  +-----------------------+                             |
                                              |                                         |
                                         Consumed Via                                   |
                                          Manual Ack                                    |
                                              v                                         |
                                  +-----------------------+                             |
                                  | Worker Service        | ----------------------------+
                                  | (Node.js Background)  |  (Updates status & attempt history)
                                  +-----------------------+
                                              |
                                        Attempts POST
                                              v
                                  +-----------------------+
                                  | Destination URL       |
                                  | (Customer Endpoint)   |
                                  +-----------------------+
```[cite: 1]

---

## 2. Key Components & Responsibilities

### **A. Ingestion API (Express.js Backend)**
* **Role:** Serves as the high-throughput entry point for incoming webhook payloads[cite: 1].
* **Persist-Before-Ack Pattern:** Accepts the payload, validates ownership/structure, saves the event record into MongoDB, and only publishes to RabbitMQ after persistence succeeds[cite: 1].
* **Response Latency:** Responds to the producer in **<300ms** without waiting for actual endpoint delivery[cite: 1].

### **B. Message Broker (RabbitMQ)**
* **Role:** Decouples ingestion speed from delivery processing[cite: 1].
* **Durability:** Queue configuration and messages are marked as persistent so they survive broker restarts[cite: 1].

### **C. Worker Service (Node.js Background Process)**
* **Role:** Consumes messages from RabbitMQ and handles HTTP delivery attempts[cite: 1].
* **Manual Acknowledgments (Manual Ack):** A message is only acknowledged (`ack`) in RabbitMQ *after* the attempt result and event status are updated in MongoDB[cite: 1]. If the worker crashes mid-delivery, the unacked message automatically re-queues[cite: 1].
* **Failure Classification Engine:**
  * **Retriable Failures:** Timeouts, network glitches, HTTP status 5xx, or HTTP status 429[cite: 1].
  * **Non-Retriable Failures:** HTTP status 4xx (except 429)[cite: 1].

### **D. Database (MongoDB)**
* **Role:** Serves as the single source of truth for webhooks, user auth, event payloads, and audit trails[cite: 1].
* **Immutability:** Event attempt history logs are immutable append-only structures to preserve audit integrity[cite: 1].

### **E. Developer Dashboard (React Frontend)**
* **Role:** Displays real-time delivery counts, detailed event execution history, and DLQ management[cite: 1].

---

## 3. Event State Machine

Every event moves through a strict lifecycle[cite: 1]. Only `DELIVERED` and `DEAD_LETTERED` are terminal states[cite: 1].

```text
                      [Event Ingested]
                             │
                             ▼
                          PENDING ──── (Non-Retriable 4xx Error) ────┐
                             │                                       │
                             ▼                                       ▼
                     (Attempt Delivery)                        DEAD_LETTERED
                        │         │                                  │
         ┌──────────────┘         └──────────────┐                   │
         ▼                                       ▼                   │
     DELIVERED                                RETRYING               │
    (Terminal)                      (Exponential Backoff)            │
                                                 │                   │
                                       (Exhausted 3 Attempts)        │
                                                 └──────────►────────┤
                                                                     │
                                                           (Manual Retry in UI)
                                                                     │
                                                                     ▼
                                                                  PENDING
```[cite: 1]

---

## 4. Failure Recovery & Dead Letter Queue (DLQ)

1. **Transient Error Pipeline:**
   * Retry attempts apply **Exponential Backoff + Jitter** across 3 attempts (e.g., ~10s $\rightarrow$ ~60s $\rightarrow$ ~5min)[cite: 1].
   * If all 3 attempts fail, the event status transitions to `DEAD_LETTERED`[cite: 1].
2. **Hard Failure Pipeline:**
   * Invalid payloads or 4xx recipient responses bypass retries completely and route straight to `DEAD_LETTERED`[cite: 1].
3. **Manual Recovery:**
   * Operators can inspect failed logs on the dashboard and click **Retry** to transition the event back to `PENDING`[cite: 1].
   * If the underlying parent webhook was deleted, manual retries safely fail with an explicit user error rather than an unhandled system exception[cite: 1].

---

## 5. Security & Edge Case Mitigation

| Threat / Edge Case | Architectural Mitigation Strategy | PRD Reference |
| :--- | :--- | :--- |
| **SSRF Attacks** | Destination URLs are validated against loopback, link-local, and private IP ranges at creation and edit time[cite: 1]. | FR-05, NFR-08[cite: 1] |
| **Worker Crashes** | Manual RabbitMQ acknowledgments ensure unacked messages return to queue automatically upon worker disconnects[cite: 1]. | NFR-03[cite: 1] |
| **Stored XSS** | All event payload fields rendered on the frontend dashboard are strictly HTML-escaped[cite: 1]. | NFR-09[cite: 1] |
| **Duplicate Delivery** | Employs an At-Least-Once guarantee model[cite: 1]. Downstream clients are advised to enforce idempotency keys[cite: 1]. | Section 10[cite: 1] |
| **Large Payload Floods** | Hard restriction on ingestion payloads enforced at **256KB**[cite: 1]. | NFR-12[cite: 1] |