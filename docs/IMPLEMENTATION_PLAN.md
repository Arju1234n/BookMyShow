# CineBook — Phased Implementation Plan

This plan upgrades the audited codebase incrementally across 10 phases while preserving backward-compatible APIs where practical and keeping all tests passing.

---

## Phase 1: Repository Audit & Implementation Plan (Current)
- Complete audit of `backend/`, `frontend/`, and `admin/`.
- Produce `docs/PROJECT_AUDIT.md`, `docs/IMPLEMENTATION_PLAN.md`, and `docs/UPDATED_ARCHITECTURE.md`.

## Phase 2: Authentication & Security Hardening
- Remove public `POST /admin/register`; add secure CLI/script admin provisioning (`backend/scripts/createAdmin.js`) and role-based `adminProtect`.
- Require `JWT_SECRET` in non-test environments (no insecure fallback secret).
- Add ownership verification middleware/checks on user profiles, bookings, payments, and tickets.
- Protect `GET /stats` with `adminProtect` (provide a minimal public `/stats/summary` for the home page if needed without exposing revenue/admin data).
- Remove/restrict user access to `PUT /seats/:seatId/status` (only server-side reservation/payment flows or admin can mutate seat state).
- Add `express-rate-limit`, `express-mongo-sanitize` (or custom NoSQL sanitizer), strict configurable CORS allowlist, input validation, and environment variable validation.
- Fix `admin/src/contexts/AuthContext.jsx` ESLint errors and JWT expiry/role validation; fix `frontend/src/context/AuthContext.js` safe JSON parsing and auth hydration.

## Phase 3: Database Upgrade & Theatre / Screen Management
- Upgrade Mongoose schemas with timestamps, references, validation, and compound indexes:
  - `Theatre` (name, city, location, address, amenities, operating_hours, is_active)
  - `Screen` (theatre_id, name, total_seats, layout_config with Silver/Gold/Platinum rows & pricing multipliers)
  - `Show` (movie_id, theatre_id, screen_id, show_time, end_time, base_price, category_pricing, status: `scheduled` | `cancelled` | `rescheduled`)
  - `Seat` (show_id, seat_number, row, col, category: `Silver` | `Gold` | `Platinum`, price, status: `available` | `locked` | `booked`, locked_by, lock_expires_at, booking_id)
  - `Booking`, `Payment`, `Ticket`, `Refund`, `AdminLog`
- Implement Screen CRUD and Show scheduling/rescheduling/cancellation without duplicate seat generation.
- Update `admin` with Screen Management and enhanced Theatre/Show management; update `frontend` with city/theatre/date/screen filtering and category-wise pricing.

## Phase 4: Atomic Seat Reservation & Booking Engine
- Implement server-side `bookingService` and `seatLockService`:
  - `POST /bookings/lock-seats`: Atomically lock requested `available` seats (or expired `locked` seats) for `user_id` with `lock_expires_at = now + LOCK_TTL_MINUTES` (configurable 5–10 mins) using MongoDB atomic updates / transactions, creating a `pending` booking.
  - `POST /bookings/confirm` (called by verified payment flow) & `POST /bookings/:id/cancel` (soft-cancels booking, marks `Booking.status = 'cancelled'`, releases seats, preserves financial records, triggers refund eligibility).
  - Background expiration job (`backend/jobs/seatLockExpiryJob.js`) to release expired locks and mark stale `pending` bookings as `expired`.
- Update `frontend` `SeatBooking.js` and `Payment.js` to use server-computed pricing and lock countdowns, fetching show details by `showId` so page reloads work cleanly.

## Phase 5: Razorpay Payment Integration & Refund Workflow
- Implement an isolated `paymentAdapter` (`backend/services/razorpayService.js`) supporting Razorpay test mode (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`):
  - Server-side order creation (`POST /payments/create-order`).
  - HMAC-SHA256 signature verification (`POST /payments/verify`).
  - Idempotent webhook handler (`POST /payments/webhook`) with signature + replay protection.
  - Failure handling (marks payment `failed`, releases locked seats).
  - Refund workflow (`POST /refunds`, `Refund` model, admin approval/status tracking).
- Update `frontend` `Payment.js` and `admin` Refund/Payment management.

## Phase 6: Real-Time Updates with Socket.IO
- Attach `socket.io` to the HTTP server in `backend/server.js` (and `backend/sockets/seatSocket.js`).
- Room-based isolation by `showId` (`show:<showId>`) and authenticated user/admin rooms (`user:<userId>`, `admin:notifications`).
- Emit `seat:locked`, `seat:released`, `seat:booked`, `booking:confirmed`, and `admin:booking_created`.
- Integrate `socket.io-client` in `frontend` `SeatBooking.js` and `admin` `Dashboard.jsx`.

## Phase 7: QR Ticket System & Verification
- Generate cryptographically signed / unique `ticket_code` + QR data URL (`qrcode` package) on confirmed booking.
- Add `GET /tickets/booking/:bookingId` (owner/admin only) and `POST /tickets/verify` (admin/staff only) to validate ticket status, prevent reuse (`used_at`, `is_used`), and return movie/theatre/screen/seat/payment details.
- Add Digital Ticket view in `frontend` and QR Scanner/Verification panel in `admin`.

## Phase 8: Admin Dashboard, Analytics & Customer UI Polish
- Backend analytics endpoints (`/admin/analytics`): daily/weekly/monthly revenue, popular movies, theatre occupancy %, booking trends, payment failures, and `AdminLog` audit trail.
- Admin pages: upgraded Dashboard with analytics, User Management, Payment & Refund Management, Admin Activity Logs.
- Customer UI polish: configurable `REACT_APP_API_URL` / `VITE_API_URL`, movie search, genre/language/city filters, trailer modal, responsive dark cinema UI, proper loading/empty/error states, and 404 route.

## Phase 9: Automated Testing & Bug Fixing
- Configure **Jest + Supertest** (with `mongodb-memory-server` or dedicated test DB) for backend unit & integration tests covering Auth, Booking/Concurrency/Lock Expiry, Razorpay/Webhook/Refund, QR Tickets, and Admin CRUD.
- Configure **Playwright** for end-to-end customer & admin flows.
- Fix any regressions and ensure all tests pass.

## Phase 10: Deployment, DevOps & Documentation
- Add `Dockerfile`s and `docker-compose.yml` (backend, frontend, admin, MongoDB, optional Redis).
- Add GitHub Actions CI/CD workflow (`.github/workflows/ci.yml`).
- Enhance `/health` endpoint and structured logging.
- Update `README.md` with complete CineBook documentation, ER diagram, architecture, API docs, env vars, and deployment/backup guides.
