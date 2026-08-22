# Database Documentation

This document describes the Mongoose schemas used by SafetyNet.

## Overview
SafetyNet uses MongoDB via Mongoose. Three primary models exist:
- User
- Webhook
- Event

### Relationship (ASCII)

User
  |
  v (owner)
Webhook
  |
  v (webhook)
Event

## User
File: `backend/src/models/user.model.js`

Fields:
- username
  - Type: String
  - Required: yes
  - Notes: trimmed

- email
  - Type: String
  - Required: yes
  - Unique: yes
  - Notes: stored lowercase and trimmed

- password
  - Type: String
  - Required: false (optional for Google users; local users have hashed password)
  - Notes: hashed with bcrypt when created via /register

- googleId
  - Type: String
  - Unique: true (sparse)
  - Notes: set when using Google login

- role
  - Type: String
  - Enum: ["user", "admin"]
  - Default: "user"

Timestamps: yes (createdAt, updatedAt)

## Webhook
File: `backend/src/models/webhook.model.js`

Fields:
- name
  - Type: String
  - Required: yes
  - Notes: user-specified name for the webhook

- url
  - Type: String
  - Required: yes
  - Notes: validated by controller using `new URL()` to ensure proper URL format

- method
  - Type: String
  - Enum: ["POST","GET","PUT","PATCH","DELETE"]
  - Default: "POST"

- owner
  - Type: ObjectId (ref: User)
  - Required: yes
  - Notes: establishes ownership — API only returns webhooks for the logged-in user

- isActive
  - Type: Boolean
  - Default: true
  - Notes: if false events are rejected as "Webhook is inactive" on receive

- secret
  - Type: String
  - Default: "" (placeholder for future signing/verification)

Timestamps: yes

## Event
File: `backend/src/models/event.model.js`

Fields:
- webhook
  - Type: ObjectId (ref: Webhook)
  - Required: yes
  - Notes: which webhook this event targets

- payload
  - Type: Object
  - Required: yes
  - Notes: arbitrary JSON payload supplied by the caller

- status
  - Type: String
  - Enum: ["PENDING","PROCESSING","SUCCESS","FAILED","DLQ"]
  - Default: "PENDING"
  - Notes: reflect current delivery state

- attempts
  - Type: Number
  - Default: 0
  - Notes: increments each delivery attempt by the worker

- lastError
  - Type: String
  - Default: ""
  - Notes: stores the most recent delivery error message for debugging

Timestamps: yes (createdAt, updatedAt)

Notes
- Ownership: events are associated to webhooks and access control is based on webhook.owner
- Indexes: none are explicitly declared in the models; for larger datasets consider indexes on `webhook` and `status`.
