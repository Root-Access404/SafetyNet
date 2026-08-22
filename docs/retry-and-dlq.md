# Retry and Dead Letter Queue (DLQ)

This document explains the current implementation of retry and DLQ behavior in SafetyNet.

## Configuration
- `MAX_ATTEMPTS` environment variable controls how many delivery attempts the worker will perform for a single event.
  - Default: 3 (if `process.env.MAX_ATTEMPTS` is not set or invalid)
  - Location: read in `backend/src/workers/webhook.worker.js`

## Delivery flow (summary)
1. Worker consumes message for event
2. Worker increments `event.attempts` and saves the Event document
3. Worker attempts HTTP delivery (axios, 5000ms timeout)
4. On success: event.status = `SUCCESS`, event.lastError = '' and message is acked
5. On failure:
   - event.status = `FAILED`
   - event.lastError set to error message
   - If `event.attempts < MAX_ATTEMPTS`, worker requeues the message to `webhook_events` and acks current message
   - If `event.attempts >= MAX_ATTEMPTS`, worker sets event.status = `DLQ`, sends a message to `webhook_events_dlq`, and acks the message

## Event fields used
- `attempts` (Number) — incremented each delivery attempt
- `lastError` (String) — most recent failure reason
- `status` (String) — 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED' | 'DLQ'

## Retry conditions
- Retries are unconditional on type of error (any thrown error during delivery triggers retry logic)
- There is no special handling for HTTP status codes — the axios call will throw for network errors and non-2xx responses as implemented in the worker code (the worker treats any thrown error as a failure)

## Backoff
- The worker requeues immediately; there is no exponential backoff implemented at message requeue time in the worker logic.
- The RabbitMQ connection code (backend/src/services/rabbitmq.service.js) uses exponential backoff for connection retries when establishing the connection, but not for inter-message retries.

## DLQ
- DLQ queue name: `webhook_events_dlq`
- When an event reaches MAX_ATTEMPTS, the worker:
  - sets `event.status = 'DLQ'`
  - saves the event document
  - sends a persistent message to `webhook_events_dlq` with { eventId, webhookId }

## Manual retry
- Endpoint: POST `/api/v1/events/:id/retry` (authenticated)
- Behavior:
  - Only works when `event.status === 'DLQ'`
  - Resets `event.status = 'PENDING'`, `attempts = 0`, `lastError = ''`
  - Calls `sendToQueue(eventId, webhookId)` to re-enqueue the event

## Recommendations (non-implemented improvements)
- Implement exponential backoff or delayed requeueing to avoid rapid retry storms on persistent failures.
- Consider distinguishing retry behavior by HTTP status codes (4xx vs 5xx) — permanent client errors could be moved to DLQ without retries.
- Add metrics for attempt counts and DLQ size.
