# Architecture

This document explains SafetyNet's architecture and why key design choices were made.

ASCII diagram

User
  |
  v
React Frontend (Vite + Tailwind)
  |
  v
Express API (/api/v1)
  |  \---> MongoDB (store webhooks & events)
  v
RabbitMQ (webhook_events queue)
  v
Worker (separate Node process)
  v
Webhook destination (external HTTP endpoint)

Components

- Frontend (frontend/)
  - React + Vite application that provides a dashboard, webhook CRUD and event viewing.
  - Uses Axios via `frontend/src/services/api.js` to call the backend API.

- Backend (backend/)
  - Express application that exposes REST API under `/api/v1`.
  - Routes: `/api/v1/users`, `/api/v1/webhooks`, `/api/v1/events`.
  - Auth: JWT tokens are issued on login and verified by `src/middleware/auth.middleware.js`.
  - RabbitMQ integration: `src/services/rabbitmq.service.js` provides `connectRabbitMQ`, `sendToQueue`, and `closeRabbitMQ`.
  - DB: Mongoose models for User, Webhook, and Event.

- RabbitMQ
  - Acts as a durable buffer between the API (producer) and the worker (consumer).
  - Main queue: `webhook_events` (durable, messages persistent)
  - Dead-letter queue: `webhook_events_dlq`

- Worker (backend/src/workers/webhook.worker.js)
  - Separate Node.js process that:
    1. Connects to MongoDB
    2. Connects directly to RabbitMQ
    3. Consumes messages from `webhook_events`
    4. Loads the Event and associated Webhook from MongoDB
    5. Attempts to deliver the payload via HTTP (axios)
    6. Updates Event document (status, attempts, lastError)
    7. On failure, requeues the message up to `MAX_ATTEMPTS`; on exceeding attempts moves the event to DLQ and enqueues to `webhook_events_dlq`

Why RabbitMQ?
- Decouples event reception from delivery work and provides durability and persistence for events.
- Allows the worker to scale independently from the API.

Why a separate worker process?
- Delivery attempts can be slow or blocked by network timeouts; moving delivery out of the API keeps the API responsive and simple.
- Isolates retry logic to one place and makes resource allocation independent.

Why store events in MongoDB?
- Allows the system to provide a dashboard of event state, attempts, last error messages and to support manual inspection and retries.

Asynchronous delivery
- API receives event → stores Event (PENDING) → enqueues (RabbitMQ)
- Worker consumes queue, performs HTTP delivery, updates Event status.

Retry & DLQ
- `MAX_ATTEMPTS` (environment-configurable) controls how many delivery attempts occur.
- Worker increments `event.attempts` on each delivery attempt and updates `event.lastError` on failure.
- When attempts exceed `MAX_ATTEMPTS` the event.status is set to `DLQ` and a message is sent to the DLQ queue for observability.

Authentication & ownership
- Auth middleware expects `Authorization: Bearer <token>` header and sets `req.user` from the decoded token.
- Webhook CRUD and event views enforce ownership: users only access their own webhooks & events.

Notes & limitations
- This is a single-node app (monolith + worker). It is not a microservices architecture.
- No external monitoring or structured logging is included in this repo; recommended in `docs/security.md`.
