# CineBook — Updated System Architecture

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                             CLIENT LAYER                                │
│  ┌────────────────────────────────┐  ┌───────────────────────────────┐  │
│  │   Customer App (React 19 CRA)  │  │  Admin Dashboard (React+Vite) │  │
│  │   Port: 3000                   │  │  Port: 5173                   │  │
│  │   - REST (Axios + JWT)         │  │  - REST (Axios + Admin JWT)   │  │
│  │   - Real-time (Socket.IO)      │  │  - Real-time (Socket.IO)      │  └──────┬─────────────────────────┘  └──────────────┬────────────────┘  │
└─────────┼───────────────────────────────────────────┼───────────────────┘
          │               HTTPS / WSS                 │
          ▼                                           ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         API & REALTIME LAYER                            │
│                    Node.js + Express 5 + Socket.IO                      │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐  ┌───────────────┐  │
│  │ Middlewares │  │  Validators  │  │ Controllers │  │ Socket Rooms  │  │
│  │ Auth/RBAC   │  │  Input/Body  │  │ Thin HTTP   │  │ show:<id>     │  │
│  │ RateLimit   │  │  Sanitizer   │  │ Handlers    │  │ admin:alerts  │  │
│  └──────┬──────┘  └──────┬───────┘  └──────┬──────┘  └───────┬───────┘  │
│         └────────────────┴─────────────────┴─────────────────┘          │
│                                   │                                     │
│  ┌────────────────────────────────▼──────────────────────────────────┐  │
│  │                         SERVICE LAYER                             │  │
│  │  authService │ theatreService │ seatLockService │ bookingService  │  │
│  │  razorpayService (Payment Adapter) │ ticketService │ analyticsSvc │  │
│  └────────────────────────────────┬──────────────────────────────────┘  │
│                                   │                                     │
│  ┌────────────────────────────────▼──────────────────────────────────┐  │
│  │                       BACKGROUND JOBS                             │  │
│  │              seatLockExpiryJob (Releases expired locks)           │  │
│  └───────────────────────────────────────────────────────────────────┘  │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
          ┌─────────────────────────┼─────────────────────────┐
          ▼                         ▼                         ▼
┌───────────────────┐     ┌──────────────────┐     ┌──────────────────────┐
│  MongoDB Atlas /  │     │  Razorpay API    │     │  Storage / Optional  │
│  Local MongoDB    │     │  (Test Mode +    │     │  Redis (TTL locks) & │
│  (Source of Truth)│     │   Webhooks)      │     │  Cloudinary/Multer   │
└───────────────────┘     └──────────────────┘     └──────────────────────┘
```

---

## 2. Target Backend Directory Structure

```
backend/
├── config/          # Env validation, CORS allowlist, DB & logger config
├── controllers/     # Thin HTTP request/response handlers
├── jobs/            # Scheduled cleanup for expired seat locks
├── middleware/      # JWT auth, RBAC, ownership checks, rate limit, error handler
├── models/          # Mongoose schemas (User, Admin, Movie, Theatre, Screen, Show, Seat, Booking, Payment, Ticket, Refund, AdminLog)
├── routes/          # Express route definitions
├── scripts/         # Admin provisioning & seed scripts
├── services/        # Business logic (booking, seat locking, Razorpay, QR tickets, analytics)
├── sockets/         # Socket.IO connection, auth, and room event handlers
├── tests/           # Jest + Supertest integration & concurrency tests
├── utils/           # API response helpers, token/signature utilities
├── validators/      # Request payload validation schemas
└── server.js        # HTTP + Express + Socket.IO bootstrap
```

---

## 3. Core Data Model & Relationships

```
Theatre (1) ──< Screen (N) ──< Show (N) ──< Seat (N)
                                 │            │
Movie (1) ───────────────────────┘            │
                                              ▼
User (1) ──< Booking (N) ──< Ticket (N)   [references Seat]
                │
                ├──< Payment (N) ──< Refund (N)
```

- **Seat Reservation Integrity:**
  - `Seat` has a compound unique index `{ show_id: 1, seat_number: 1 }`.
  - Seat states: `available` → `locked` (`locked_by`, `lock_expires_at`, `booking_id`) → `booked` (`booking_id`).
  - Atomic lock acquisition only succeeds when `status === 'available'` OR (`status === 'locked'` AND `lock_expires_at < now`).
  - MongoDB remains the single source of truth; cancellations soft-update `Booking`, `Payment`, and `Ticket` statuses while releasing seats.

---

## 4. Target API Surface Overview

| Domain | Key Endpoints | Auth / Role |
|--------|---------------|-------------|
| **Auth** | `POST /auth/register`, `POST /auth/login`, `GET/PUT /auth/profile/:userId` | Public / Owner |
| **Admin Auth** | `POST /admin/login` (public registration removed) | Public |
| **Movies** | `GET /movies` (search/filter/pagination), `POST/PUT/DELETE /movies` | Public / Admin |
| **Theatres & Screens** | `GET /theatres`, `POST/PUT/DELETE /theatres`, `GET/POST/PUT/DELETE /screens` | Public / Admin |
| **Shows & Seats** | `GET /shows`, `POST/PUT/DELETE /shows`, `GET /seats/show/:showId` | Public / Admin |
| **Bookings** | `POST /bookings/lock-seats`, `GET /bookings/my`, `POST /bookings/:id/cancel`, `GET /bookings` | User (Owner) / Admin |
| **Payments & Refunds** | `POST /payments/create-order`, `POST /payments/verify`, `POST /payments/webhook`, `POST /refunds` | User / Webhook / Admin |
| **Tickets** | `GET /tickets/booking/:bookingId`, `POST /tickets/verify` | Owner / Admin |
| **Analytics & Logs** | `GET /admin/analytics`, `GET /admin/logs`, `GET /admin/users` | Admin |
| **Health** | `GET /`, `GET /health` | Public |
