# Deployment

This document explains considerations for deploying SafetyNet.

## High level topology

Internet
  |
  v
Frontend Hosting (static files / CDN)
  |
  v
Backend API (Express)
  |-- MongoDB (managed cluster)
  |-- RabbitMQ (managed/hosted)
  v
Worker (separate process reading from RabbitMQ)
  |
  v
Webhook destination

## Environment variables (minimum)

Backend (.env)
- PORT (e.g., 5000)
- MONGO_URI (production MongoDB connection string)
- JWT_SECRET (strong random secret)
- RABBITMQ_URL (amqp://...)
- CLIENT_URL (frontend origin for CORS)
- MAX_ATTEMPTS (optional, default 3)
- NODE_ENV=production

Frontend (.env)
- VITE_API_URL (e.g., https://api.example.com/api/v1)
- VITE_GOOGLE_CLIENT_ID (optional)

## Backend (production)
- Install dependencies and run with a process manager (systemd, pm2, Docker, containers)
- Use NODE_ENV=production
- Ensure `JWT_SECRET` is stored in secret manager / environment and is not checked into Git
- Back up MongoDB and configure a managed cluster for high availability
- Use TLS for API server (behind reverse proxy or platform load balancer)

## Worker
- Run as a separate service/process — it must have network access to RabbitMQ and MongoDB
- Provide the same MONGO_URI and RABBITMQ_URL environment variables
- Set MAX_ATTEMPTS as desired in production

## RabbitMQ
- Use a managed RabbitMQ (CloudAMQP, AWS MQ, or self-hosted cluster)
- Configure durable queues and persistence
- Monitor queues (especially DLQ size)

## CORS & CLIENT_URL
- In production set `CLIENT_URL` to the actual frontend origin to restrict API access from other origins

## HTTPS
- Always use HTTPS in production for frontend and backend

## Scaling
- API servers can be scaled horizontally behind a load balancer
- Worker scaling: multiple worker processes can run in parallel (RabbitMQ will distribute messages). Be careful to avoid duplicate side-effects in consumers.

## Logging & monitoring (recommended)
- Use a centralized logging approach (winston, pino) and ship logs to ELK/Cloud logging
- Add health endpoints for readiness and liveness checks
- Monitor RabbitMQ, MongoDB, queue depth and worker errors

## CI/CD
- Build frontend and upload to artifact store or static host
- Deploy backend and worker images via Docker or CI pipeline

## Backups & secrets
- Do not commit `.env` files
- Use a secret manager for JWT_SECRET, DB credentials and RabbitMQ credentials

## Final checklist before production
- Rotate any secrets that were previously committed
- Confirm CORS origin and VITE_API_URL
- Verify TLS termination
- Configure RBAC and credentials for MongoDB & RabbitMQ
- Set up monitoring and alerting for DLQ growth, worker failures

