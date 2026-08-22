# API Documentation

All API endpoints are prefixed with `/api/v1` as configured in `backend/src/app.js`.

Base URL (development): http://localhost:5000/api/v1

Authentication
- Protected endpoints require `Authorization: Bearer <token>` header.
- Tokens are issued on login and Google login and verified by `src/middleware/auth.middleware.js`.

---

## Users

### Register
- METHOD: POST
- URL: /api/v1/users/register
- Authentication: No
- Body (JSON):
  - username: string (required)
  - email: string (required)
  - password: string (required)
- Success: 201
  - { success: true, message: 'User registered successfully', user: { id, username, email, role } }
- Errors: 400 (missing fields), 409 (user exists), 500
- Purpose: Create a user with hashed password.

### Login
- METHOD: POST
- URL: /api/v1/users/login
- Authentication: No
- Body (JSON):
  - email: string (required)
  - password: string (required)
- Success: 200
  - { success: true, message: 'Login successful', token }
- Errors: 400 (missing fields), 404 (user not found), 401 (invalid password), 500
- Purpose: Authenticate user and return JWT.

### Google Login / Register
- METHOD: POST
- URL: /api/v1/users/google-login
- Authentication: No
- Body (JSON):
  - idToken: string (Google ID token) (required)
- Behavior: Verifies Google token via `google-auth-library`, creates user if not found, returns JWT.
- Success: 200 (existing user) or 201 (new user)

### Profile (demo route)
- METHOD: GET
- URL: /api/v1/users/profile
- Authentication: Yes
- Purpose: simple authenticated endpoint returning success message.

---

## Webhooks
All webhook endpoints are protected by JWT and enforce ownership.

### Create webhook
- METHOD: POST
- URL: /api/v1/webhooks
- Authentication: Yes
- Body (JSON):
  - name: string (required)
  - url: string (required, validated by URL constructor)
  - method: one of POST|GET|PUT|PATCH|DELETE (optional, default POST)
  - secret: string (optional)
- Success: 201, returns created webhook object
- Errors: 400 (missing/invalid URL), 401 (missing token), 500
- Purpose: Register a destination webhook for the authenticated user.

### Get all webhooks
- METHOD: GET
- URL: /api/v1/webhooks
- Authentication: Yes
- Success: 200
  - { success: true, count, webhooks }
- Purpose: List webhooks owned by the authenticated user.

### Get webhook by ID
- METHOD: GET
- URL: /api/v1/webhooks/:id
- Authentication: Yes
- Success: 200
  - { success: true, webhook }
- Errors: 404 (not found), 401 (no token), 500
- Purpose: Retrieve a single webhook owned by the user.

### Update webhook
- METHOD: PUT
- URL: /api/v1/webhooks/:id
- Authentication: Yes
- Body (JSON): fields to update (url will be validated if present)
- Success: 200 with updated webhook
- Errors: 400 (invalid URL), 404 (not found), 500

### Delete webhook
- METHOD: DELETE
- URL: /api/v1/webhooks/:id
- Authentication: Yes
- Success: 200
- Errors: 404 (not found), 500

---

## Events

### Receive webhook event (public endpoint)
- METHOD: POST
- URL: /api/v1/events/:webhookId
- Authentication: No (intentionally public — external services post events)
- Body: arbitrary JSON payload (required)
- Behavior:
  - Validates webhookId format and existence
  - Validates webhook is active
  - Creates Event document with `status: PENDING`
  - Enqueues a message to RabbitMQ with `eventId` and `webhookId`
- Success: 201 { success: true, message: 'Event received successfully', event }
- Errors: 400 (invalid id, inactive, empty payload), 404 (webhook not found), 500

### List events (user)
- METHOD: GET
- URL: /api/v1/events
- Authentication: Yes
- Behavior: Returns events for webhooks owned by authenticated user (populated webhook name/url/method)
- Success: 200 { success: true, count, events }

### Get event by ID
- METHOD: GET
- URL: /api/v1/events/:id
- Authentication: Yes
- Behavior: Returns event if the associated webhook is owned by the authenticated user
- Errors: 400, 403 (access denied), 404

### Retry event (manual retry of DLQ event)
- METHOD: POST
- URL: /api/v1/events/:id/retry
- Authentication: Yes
- Behavior:
  - Validates event and ownership
  - Only allows retry when event.status === 'DLQ'
  - Resets event.status = 'PENDING', attempts = 0, lastError = '' and re-enqueues message
- Success: 200 { success: true, message: 'Event added back to retry queue', event }

---

Notes
- The public event receiver is intentionally unauthenticated so that any external service can POST events to the webhook URL. Ownership and security are enforced by keeping webhooks private to users and including validation before accepting events.
- All protected endpoints require `Authorization: Bearer <token>` header.

Examples

Register (curl)

```bash
curl -X POST http://localhost:5000/api/v1/users/register -H "Content-Type: application/json" -d '{"username":"alice","email":"alice@example.com","password":"secret123"}'
```

Login (curl)

```bash
curl -X POST http://localhost:5000/api/v1/users/login -H "Content-Type: application/json" -d '{"email":"alice@example.com","password":"secret123"}'
```

Receive event (example)

```bash
curl -X POST http://localhost:5000/api/v1/events/<webhookId> -H "Content-Type: application/json" -d '{"message":"hello"}'
```

