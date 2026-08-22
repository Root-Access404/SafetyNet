# Security

This document summarizes implemented security controls and recommended improvements.

## IMPLEMENTED
- JWT authentication
  - Tokens are signed using `process.env.JWT_SECRET` and verified in `src/middleware/auth.middleware.js`.

- Password hashing
  - Passwords are hashed with `bcrypt` on registration (10 salt rounds in current code)

- Protected routes & ownership checks
  - Webhook and event access is restricted to the owner. Controllers filter by `owner: req.user.id` and perform ownership checks.

- Environment-based configuration
  - Secrets and connection strings are loaded from environment variables (see `.env.example`). `.env` is in `.gitignore`.

- Input validation
  - Webhook URLs are validated using the `URL` constructor in controllers.
  - Event receiver checks payload presence and webhook existence.

- CORS
  - `CLIENT_URL` controls allowed origin for the API in `backend/src/app.js`.

## RECOMMENDED (NOT IMPLEMENTED)
- Rate limiting
  - Add rate limiting (e.g., express-rate-limit) to public event endpoints to mitigate spam and accidental overload.

- SSRF / URL validation improvements
  - Further validate webhook URLs to avoid SSRF (disallow private IPs, loopback addresses, and non-HTTP schemes). Consider a allowlist/denylist for production.

- Stronger hashing & password policies
  - Consider higher bcrypt cost or Argon2 for stronger hashing.

- Secure secret storage
  - Use a secrets manager (AWS Secrets Manager, Vault) instead of environment variables in production.

- HTTPS enforcement and HSTS
  - Ensure TLS termination at the ingress/load balancer and use HSTS headers.

- Structured logging and monitoring
  - Replace console logs with structured logger (pino/winston) and push logs to a central store.

- Input size limits and request body limits
  - Configure body-parser limits and request size limits to avoid denial of service via large payloads.

- Security headers
  - Add helmet middleware (Content-Security-Policy, X-Content-Type-Options etc.)

- Secret rotation
  - Have a plan for secret rotation if secrets were ever committed

## What to do if secrets were committed
1. Identify committed files that contain secrets (do not publish secrets in PR comments)
2. Remove sensitive files from the repository or history if necessary (coordinate history rewrite carefully)
3. Immediately rotate compromised keys (DB credentials, JWT secret, OAuth client secret)
4. Update `.env.example` and ensure `.gitignore` contains `.env`

