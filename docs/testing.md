# Testing (Manual Checklist)

This document provides step-by-step manual tests to validate SafetyNet's core behaviors. Execute these with the backend, worker, MongoDB and RabbitMQ running.

## Setup
- Start MongoDB and RabbitMQ
- Start backend: `cd backend && npm run dev`
- Start worker: `cd backend && npm run worker`
- Start frontend: `cd frontend && npm run dev`
- Use Postman / curl / browser to run tests

## AUTH TESTS
[ ] Register
  - POST /api/v1/users/register with username, email, password
  - Expected: 201, user object returned (id, username, email)

[ ] Login
  - POST /api/v1/users/login with email & password
  - Expected: 200, JWT token returned

[ ] Invalid login
  - Wrong password
  - Expected: 401 Invalid password

[ ] Protected route without token
  - GET /api/v1/webhooks without Authorization header
  - Expected: 401 Authorization token missing

[ ] Logout (frontend)
  - On frontend, click Sign out and verify token cleared from localStorage and redirected

[ ] Google login (if configured)
  - POST /api/v1/users/google-login with idToken
  - Expected: 200 or 201 with JWT token

## WEBHOOK CRUD
[ ] Create webhook
  - POST /api/v1/webhooks with name, url, method (Authorization header required)
  - Expected: 201, webhook created and owner = user id

[ ] View webhooks
  - GET /api/v1/webhooks
  - Expected: 200, list includes created webhook

[ ] View webhook details
  - GET /api/v1/webhooks/:id
  - Expected: 200, correct webhook fields

[ ] Edit webhook
  - PUT /api/v1/webhooks/:id update name or url
  - Expected: 200, webhook updated

[ ] Delete webhook (confirm)
  - DELETE /api/v1/webhooks/:id
  - Expected: 200, webhook removed
  - Frontend: ConfirmDialog should appear before deletion

[ ] Ownership protection
  - Attempt CRUD on webhook owned by another user (simulate another token)
  - Expected: 404 or 403 as appropriate

## EVENT DELIVERY
[ ] Send event
  - POST /api/v1/events/:webhookId with JSON payload
  - Expected: 201, event created status PENDING and returned event object

[ ] Event becomes PENDING
  - Verify in DB that event.status === 'PENDING'

[ ] RabbitMQ receives event
  - Worker log should show "Event <id> queued" and then consumption log

[ ] Worker processes event
  - Worker attempts delivery and updates event.status to SUCCESS on 2xx

[ ] Successful HTTP response
  - Verify event.status === 'SUCCESS' and attempts incremented (should be 1)

## FAILURE / RETRY
[ ] Invalid destination URL
  - Create webhook with invalid or unreachable URL
  - POST event; worker should mark FAILED and requeue if attempts < MAX_ATTEMPTS

[ ] Retry behavior
  - Verify attempts increments on each delivery attempt
  - Worker requeues until attempts >= MAX_ATTEMPTS

[ ] lastError population
  - On failure, check event.lastError contains error message

## DLQ
[ ] Force repeated failures
  - Ensure event attempts reaches MAX_ATTEMPTS
  - Expected: event.status === 'DLQ' and entry in `webhook_events_dlq` appears (worker logs)

[ ] Manual retry of DLQ
  - POST /api/v1/events/:id/retry (auth)
  - Expected: event.status reset to PENDING, attempts=0, message enqueued

## DASHBOARD (frontend)
[ ] Total events displayed
[ ] Successful events count
[ ] Pending events count
[ ] Failed events count
[ ] DLQ events count
[ ] Recent event list shows new events
[ ] Retry button triggers POST /api/v1/events/:id/retry and UI reflects change

## Notes
- Record the exact responses, status codes and DB documents observed during tests.
- If any step fails, capture backend logs, worker logs and network traces.
- Automating these tests via unit/integration tests and CI is recommended for future work.
