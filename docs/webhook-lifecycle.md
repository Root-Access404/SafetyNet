# Webhook Lifecycle

This document describes the lifecycle of a webhook event in SafetyNet.

1. User creates a webhook
   - POST /api/v1/webhooks (authenticated)
   - The Webhook document is stored in MongoDB with fields: name, url, method, owner, isActive

2. External event received
   - POST /api/v1/events/:webhookId (public)
   - The controller validates webhookId and checks webhook existence and isActive
   - If the payload is present, an Event document is created with status `PENDING`

3. Event queueing
   - After creating an Event, the API calls `sendToQueue(eventId, webhookId)` which publishes a message to RabbitMQ queue `webhook_events`
   - Message payload: { eventId, webhookId } (JSON, persistent)

4. Worker consumes the event
   - Worker (backend/src/workers/webhook.worker.js) consumes messages from `webhook_events`
   - Worker loads Event by eventId and finds the associated Webhook

5. Delivery attempt
   - Worker increments `event.attempts` and saves it
   - Worker issues an HTTP request to `webhook.url` using `webhook.method` with `event.payload` as body
   - Successful HTTP response:
     - event.status = `SUCCESS`
     - event.lastError = ''
     - Event saved
     - Message acknowledged and removed from queue

6. Failure handling
   - If delivery fails (network error, non-2xx response, timeout), worker sets:
     - event.status = `FAILED`
     - event.lastError = error.message
     - event.attempts has already been incremented
   - If event.attempts < `MAX_ATTEMPTS` (environment variable, default 3) worker requeues the message back to `webhook_events` (persistent)
   - If event.attempts >= `MAX_ATTEMPTS`, worker sets event.status = `DLQ` and sends a message to the `webhook_events_dlq` queue (persistent)

7. Manual retry
   - API exposes POST /api/v1/events/:id/retry (authenticated)
   - Allowed only when event.status === 'DLQ'
   - Endpoint resets event.status = 'PENDING', event.attempts = 0, event.lastError = '' and calls `sendToQueue` to re-enqueue the event

Notes
- All queue publishing is persistent and queues are declared durable.
- The worker uses a timeout for HTTP requests (5000ms) to avoid stuck deliveries.
- The public event receive endpoint intentionally does not require authentication so external systems can POST events.
