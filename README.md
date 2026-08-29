# SafetyNet

Reliable Webhook Delivery Platform with Automatic Retry and Dead Letter Recovery.

## Overview
SafetyNet is a full-stack MERN-style application designed to receive webhook events, persist them in MongoDB, queue them with RabbitMQ, and deliver them asynchronously to external webhook destinations. It includes JWT authentication, webhook ownership protection, automatic retry handling, and a dead-letter queue (DLQ) for repeated failures.

## Problem Statement
Many services depend on reliable events sent to external systems. A webhook destination may be temporarily unavailable, return errors, or fail due to network instability. If delivery is not retried and tracked, events can be lost or become difficult to debug.

## Solution
SafetyNet decouples event intake from delivery by storing events in MongoDB and queuing them in RabbitMQ. A dedicated worker consumes the queue and attempts delivery to the configured webhook URL. Failed deliveries are retried automatically up to a configured maximum before the event is moved to a DLQ for manual retry.

## Key Features
- User registration and login with JWT authentication
- Protected frontend routes and authenticated API routes
- Webhook creation, listing, viewing, editing, and deletion
- Event ingestion for registered webhooks
- Automatic retry workflow for failed deliveries
- Dead-letter queue handling for unrecoverable events
- Manual retry for DLQ events
- Responsive SaaS-style dashboard for webhooks and event status

## Architecture

User
  |
  v
React Frontend
  |
  v
Express API
  |\n  +--> MongoDB
  |
  v
RabbitMQ
  |
  v
Worker
  |
  v
Destination webhook endpoint

## Tech Stack
Frontend
- React
- Vite
- Tailwind CSS
- Axios
- React Router

Backend
- Node.js
- Express
- MongoDB
- Mongoose
- JWT

Messaging
- RabbitMQ

Worker
- Node.js process using amqplib and axios

## Project Structure
- frontend/ — React dashboard and auth screens
- backend/ — Express API, models, routes, controllers, middleware, services
- backend/src/workers/ — delivery worker
- docs/ — architecture, API, database, testing and deployment documentation

## Authentication Flow
- User registers or logs in with email/password or Google login
- Backend validates credentials and issues a JWT
- Protected endpoints require `Authorization: Bearer <token>`
- Middleware verifies the token and stores `req.user`
- Webhooks and events are filtered by authenticated user ownership

## Webhook Flow
1. User creates a webhook with name, URL, and method
2. Webhook is stored in MongoDB and tied to the logged-in user
3. External system sends a POST event to `/api/v1/events/:webhookId`
4. Event is validated and created with status `PENDING`
5. Event is added to RabbitMQ queue
6. Worker consumes queue and sends an HTTP request to the destination URL
7. Event status is updated to `SUCCESS`, `FAILED`, or `DLQ`

## Retry Mechanism
The worker currently uses the following flow:
- Event created as `PENDING`
- Worker delivers the event
- If delivery fails, event attempts increase
- If attempts are below `MAX_ATTEMPTS`, the event is requeued
- If attempts reach the configured maximum, event status changes to `DLQ`

## Dead Letter Queue
When a request fails repeatedly and reaches the retry limit, the worker moves the event to the dead-letter queue (`webhook_events_dlq`) and records the final failure state in the Event document. A manual retry endpoint allows a DLQ event to be reset and requeued.

## Database Schema
User
- username
- email
- password
- googleId (optional)
- role

Webhook
- name
- url
- method
- owner
- isActive
- secret

Event
- webhook
- payload
- status
- attempts
- lastError

## API Overview
Important endpoints include:
- POST /api/v1/users/register
- POST /api/v1/users/login
- POST /api/v1/users/google-login
- GET /api/v1/users/profile
- POST /api/v1/webhooks
- GET /api/v1/webhooks
- GET /api/v1/webhooks/:id
- PUT /api/v1/webhooks/:id
- DELETE /api/v1/webhooks/:id
- POST /api/v1/events/:webhookId
- GET /api/v1/events
- GET /api/v1/events/:id
- POST /api/v1/events/:id/retry

See `docs/api.md` for full route-by-route documentation.

## Environment Variables
Backend example variables are defined in `backend/.env.example`.
Frontend example variables are defined in `frontend/.env.example`.

Required examples:
- MONGO_URI
- JWT_SECRET
- PORT
- RABBITMQ_URL
- CLIENT_URL
- MAX_ATTEMPTS
- VITE_API_URL

## Local Setup
### Backend
```
cd backend
npm install
cp .env.example .env
npm run dev
```

### Worker
```
cd backend
npm run worker
```

### Frontend
```
cd frontend
npm install
cp .env.example .env
npm run dev
```

### MongoDB
- Install and run MongoDB locally or use a managed MongoDB service.
- Set the connection string in `MONGO_URI`.

### RabbitMQ
- Install and run RabbitMQ locally or use a managed RabbitMQ service.
- Set the AMQP URL in `RABBITMQ_URL`.

## Testing
See `docs/testing.md` for the manual checklist covering auth, Webhook CRUD, delivery, retry, DLQ, and dashboard validation.

Frontend validation commands run:
```
cd frontend
npm run lint
npm run build
```

## Production Build
```
cd frontend
npm run build
```
The built output is generated in `frontend/dist/` and is suitable for static hosting or a reverse proxy.

## Deployment Considerations
- Use environment-based secrets and do not commit `.env` files.
- Configure CORS with a real frontend origin.
- Use HTTPS in production.
- Run backend and worker as separate services.
- Use managed MongoDB and RabbitMQ when possible.

See `docs/deployment.md`.

## Security Considerations
The project includes JWT auth, bcrypt password hashing, route protection, and ownership checks. See `docs/security.md` for implemented protections and recommended production improvements.

## SEO
The project includes basic public SEO placeholders and blocks private dashboard paths from indexing. See `docs/seo.md`.

## Screenshots
Add screenshots in a screenshots folder before publishing externally.

## Future Improvements
- Structured logging
- Health endpoints and metrics
- More robust backoff and replay controls
- CI and automated tests
- Stronger webhook URL validation for SSRF protection

## Authors / Contributors
- Project owner: Dhanalaxmi & Purva

## License
This project is for academic/professional evaluation and can be adapted under an open-source license as needed.
