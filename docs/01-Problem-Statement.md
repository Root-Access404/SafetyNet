# Problem Statement: SafetyNet Webhook Delivery Platform

## 1. Overview
Modern SaaS applications rely heavily on **webhooks** to communicate state changes asynchronously between independent services (e.g., payment confirmations, order status updates, CI/CD pipeline triggers, CRM syncs). 

Despite their critical role in distributed systems, traditional in-house webhook sender implementations are fundamentally fragile.

---

## 2. Core Problem: The Unreliability of Direct Webhooks
Most standard webhook sender implementations rely on a simple synchronous HTTP POST request (e.g., `axios.post()`). Because the receiving endpoint is outside the sender's control, direct webhook delivery frequently fails due to external issues:

* **Destination Server Downtime:** The receiving server is temporarily offline or undergoing maintenance.
* **Network & DNS Failures:** Transient network dropped connections, packet loss, or failure to resolve hostnames.
* **Rate Limiting & Throttling:** The target endpoint throttles incoming requests (HTTP status code `429 Too Many Requests`).
* **Timeouts & Slow Responses:** The destination service takes too long to process the payload, causing the sender's request to time out.
* **Unhandled 5xx Server Errors:** Transient internal server errors on the destination side.

---

## 3. Key Pain Points

###  Permanent Data Loss (Silent Dropping)
When a synchronous HTTP request fails, the payload event is usually lost forever with no automatic retry attempt.

### Zero Visibility
Failures often go completely unnoticed by system operators until downstream integration partners or customers lodge support complaints.

###  High Manual Recovery Burden
Resolving a missed event delivery requires developers to manually dig through application log files and write one-off scripts to re-trigger the missing payload.

###  Downstream Latency Coupling
Slow or unresponsive destination servers block the sender process, degrading overall application performance.

### Improper Failure Classification
Naive retry loops treat all failures identically. A server outage (`503 Service Unavailable`) should be retried automatically with exponential backoff, whereas a client payload error (`400 Bad Request`) should never be retried, as repeating the same request will produce the exact same outcome.

---

## 4. Internal Infrastructure Reliability Challenge
Building a retry/Dead Letter Queue (DLQ) system isn't simply about running a retry loop three times. If the delivery system itself fails internally—due to a **worker process crash**, a **message broker restart**, or **duplicate queue consumption**—it merely moves the reliability problem elsewhere rather than solving it.

The platform must guarantee zero event loss across all internal pipeline handoffs: **ingestion $\rightarrow$ durable queuing $\rightarrow$ worker consumption $\rightarrow$ delivery execution**.

---

## 5. Objectives & Expected Solution
SafetyNet solves these vulnerabilities by decoupling ingestion from delivery using an asynchronous queue-based architecture:

1. **Persist-Before-Ack Durability:** Persist incoming events to a database before acknowledging success to the caller, ensuring no event is accepted into memory only to be lost on crash.
2. **Asynchronous Queuing:** Utilize RabbitMQ to decouple ingestion from delivery latency.
3. **Smart Failure Classification:** Automatically distinguish between transient failures (retriable via exponential backoff with jitter) and permanent failure states (non-retriable).
4. **Dead Letter Queue (DLQ) & Observability:** Safely capture exhausted or non-retriable failures in a DLQ, providing operators with a clear view of attempt logs and manual replay capabilities.