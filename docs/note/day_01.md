# SafetyNet - Day 1 Notes

## Project Overview

SafetyNet is a reliable webhook delivery platform.

The main purpose of SafetyNet is to make webhook delivery reliable by:
- Sending webhook events.
- Automatically retrying failed webhook deliveries.
- Storing failed events.
- Moving permanently failed events to a Dead Letter Queue (DLQ).
- Allowing recovery of failed events.

---

# What is a Webhook?

A webhook is an HTTP callback mechanism where one application sends data automatically to another application when a specific event occurs.

Instead of continuously asking for updates (polling), the sender pushes data when an event happens.

Example:

Payment completed
        |
        |
        ↓
Payment service sends webhook
        |
        |
        ↓
Order system receives notification


Real-life analogy:

A webhook is like a delivery notification.

The courier company informs you when your package status changes instead of you checking every minute.

---

# Why do we need Retry Mechanism?

Webhooks can fail because of:

- Network problems
- Server downtime
- Timeout errors
- Temporary service failures

Without retry:

Webhook fails → Data lost 


With retry:

Webhook fails

↓

Retry attempt 1

↓

Retry attempt 2

↓

Retry attempt 3

↓

Move to Dead Letter Queue


Retry improves reliability and prevents data loss.

---

# What is Dead Letter Queue (DLQ)?

A Dead Letter Queue stores webhook events that failed after maximum retry attempts.

It keeps information like:

- Payload data
- Failure reason
- Retry count
- Timestamp
- Recovery status


Purpose:

- Debug failures
- Analyze problems
- Retry failed events later

---

# Technology Stack

## Frontend

React:
- Used to build user interface.
- Creates dashboard and user interactions.

Vite:
- Fast development tool for React projects.
- Provides faster build and development experience.

Tailwind CSS:
- Used for styling UI components.

---

## Backend

Node.js:
- Runs JavaScript on the server.

Express.js:
- Backend framework used to create APIs.
- Handles HTTP requests and responses.

---

## Database

MongoDB Atlas:
- Cloud database used to store application data.

Mongoose:
- ODM library that connects Node.js with MongoDB.
- Helps create schemas and interact with database easily.

---

# Backend Request Flow

The flow of a request:

Client (React/Postman)

        |

        ↓

Express Route

        |

        ↓

Controller

        |

        ↓

Database

        |

        ↓

Response

        |

        ↓

Client


Important:

MongoDB does not directly communicate with the frontend.

Express acts as the middle layer.

---

# Express Concepts

## express()

express() creates an Express application object.

Example:

```javascript
const app = express();

The app object is used to:

Create routes.
Add middleware.
Start the server.
app.get()

app.get() creates a route for HTTP GET requests.

Example:

app.get("/", (req,res)=>{
    res.send("Hello");
});

GET is usually used for fetching data.

Request (req)

req represents the request sent by the client.

It contains:

URL
Headers
Parameters
Body data

Example:

User sends login details.

Those details come through req.

Response (res)

res represents the response sent from the server back to the client.

Examples:

res.send()

res.json()
app.listen()

app.listen() starts the Express server and makes it ready to accept requests.

Example:

app.listen(PORT)
Database Connection

Database connection is kept in a separate file.

Structure:

backend

config

    db.js

server.js

Reason:

Separation of Concerns.

Each file should have one responsibility.

server.js:

Starts server.

db.js:

Connects MongoDB.
Environment Variables (.env)

Sensitive information should not be stored directly in code.

Examples:

Database URL
Password
JWT secret

Instead:

.env

MONGO_URI=value
JWT_SECRET=value

Access using:

process.env.MONGO_URI
Async and Await

Database operations take time.

Example:

Connecting to MongoDB.

Because it is asynchronous, we use:

async
await

async:
Allows a function to perform asynchronous operations.

await:
Waits until the asynchronous operation completes.

Example:

await mongoose.connect()
Try Catch

Used for error handling.

Database connection can fail because of:

Wrong password
Wrong URL
Network issue

try:
Contains code that may fail.

catch:
Handles the error.

Example:

try{

}
catch(error){

}
Nodemon

Nodemon automatically restarts the backend server when code changes.

Without Nodemon:

Change code

↓

Stop server

↓

Run again

With Nodemon:

Change code

↓

Automatically restart

Packages Installed
express

Creates backend APIs.

mongoose

Connects Node.js with MongoDB.

cors

Allows frontend and backend communication.

dotenv

Loads environment variables.

jsonwebtoken

Creates authentication tokens.

bcryptjs

Encrypts passwords.

nodemon

Automatically restarts server.

Day 1 Architecture
React Frontend

       |

       |

Express Backend

       |

       |

Mongoose

       |

       |

MongoDB Atlas
Interview Questions
1. What is a webhook?

A webhook is an HTTP callback that sends data automatically from one application to another when an event occurs.

2. Why are retries needed?

Retries handle temporary failures and prevent webhook events from being lost.

3. What is DLQ?

DLQ stores permanently failed events after maximum retry attempts.

4. Difference between MongoDB and Mongoose?

MongoDB is the database.

Mongoose is a library that helps Node.js communicate with MongoDB.

5. Why use .env?

To keep sensitive information secure and separate from source code.

6. Why separate database connection?

To follow separation of concerns and keep code maintainable.