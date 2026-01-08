# SMU Campus Hub API (CPS6002 Assessment 2)

Node.js + Express REST API for campus events and bookings.

## Features
- Auth: student / staff (mock tokens)
- Events:
  - GET /events (public)
  - POST /events (staff only)
- Bookings:
  - POST /bookings (auth required)
  - POST /bookings/:id/cancel (auth required, promotes waitlist)
  - Duplicate booking prevention (409)
- Role-based access control via middleware

## Run locally
```bash
npm install
node server.js
