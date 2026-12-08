# CineBook — Complete Project Audit

**Audit Date:** December 8, 2026  
**Scope:** `backend/`, `frontend/`, `admin/`

---

## 1. Executive Summary

The existing codebase is a working BookMyShow-style MVP built with Express 5 + Mongoose (`backend/`), React 19 CRA (`frontend/`), and React 19 + Vite (`admin/`). While core CRUD and basic booking flows work, the system has **critical security vulnerabilities**, **no concurrency control for seat reservations**, **hard deletion of financial/booking records on cancellation**, **client-driven booking/payment orchestration**, **hardcoded production API URLs**, and **zero automated tests**.

---

## 2. Existing Module Inventory

### Backend (`backend/`)
- **Entry:** `server.js`, `db.js`
- **Routes (`backend/Routes/`):** `authRoutes.js`, `adminRoutes.js`, `movieRoutes.js`, `theatreRoutes.js`, `showRoutes.js`, `seatRoutes.js`, `bookingRoutes.js`, `paymentRoutes.js`, `ticketRoutes.js`, `uploadRoutes.js`, `statsRoutes.js`
- **Controllers (`backend/controllers/`):** 10 controllers matching the above routes (excluding `uploadRoutes.js` which has inline Multer logic)
- **Models (`backend/models/`):** `collections.js` (9 Mongoose schemas: `Admin`, `User`, `Movie`, `Theatre`, `Show`, `Seat`, `Booking`, `Payment`, `Ticket`), plus callback-style wrapper models (`userModel.js`, `adminModel.js`, `movieModel.js`, `theatreModel.js`, `showModel.js`, `seatModel.js`, `bookingModel.js`, `paymentModel.js`, `ticketModel.js`, `utils.js`)
- **Middleware (`backend/middleware/`):** `authMiddleware.js` (`protect`, `adminProtect`), `errorMiddleware.js` (`notFound`, `errorHandler`)

### Customer Frontend (`frontend/src/`)
- **Pages:** `Home.js`, `Movies.js`, `ShowDetails.js`, `SeatBooking.js`, `Payment.js`, `BookingHistory.js`, `Profile.js`, `Login.js`, `Register.js`
- **Components:** `Navbar.js`, `MovieCard.js`, `Loader.js`, `SeatSelector.js`
- **Context & Services:** `context/AuthContext.js`, `services/api.js`

### Admin Dashboard (`admin/src/`)
- **Pages:** `AdminLogin.jsx`, `Dashboard.jsx`, `ManageMovies.jsx`, `ManageTheatres.jsx`, `ManageShows.jsx`, `ViewBookings.jsx`
- **Components & Contexts:** `components/Layout.jsx`, `contexts/AuthContext.jsx`, `contexts/useAuth.js`, `utils/api.js`

---

## 3. Critical Security Vulnerabilities

| # | Severity | Location | Finding |
|---|----------|----------|---------|
| 1 | **Critical** | `backend/Routes/adminRoutes.js` | `POST /admin/register` is publicly accessible with no authentication or provisioning guard. Anyone can create an admin account. |
| 2 | **Critical** | `backend/Routes/statsRoutes.js` | `GET /stats` has no authentication (`adminProtect`), exposing platform revenue and counts publicly. |
| 3 | **Critical** | `backend/Routes/seatRoutes.js` | `PUT /seats/:seatId/status` only uses `protect`; any authenticated user can mark any seat `available`, `reserved`, or `booked`. |
| 4 | **Critical** | `backend/middleware/authMiddleware.js`, `authController.js`, `adminController.js` | Hardcoded fallback JWT secret `'bookmyshow_secret_key_2026'` when `JWT_SECRET` is missing; `.env` has weak `JWT_SECRET=change_me`. |
| 5 | **High** | `backend/Routes/authRoutes.js`, `bookingRoutes.js`, `paymentRoutes.js`, `ticketRoutes.js` | Missing ownership checks (`req.user.id === resource.user_id`). Any authenticated user can read/update another user's profile (`GET/PUT /auth/profile/:userId`), view/cancel another user's bookings, or fetch payments/tickets by `bookingId`. |
| 6 | **High** | `backend/controllers/bookingController.js`, `frontend/src/pages/Payment.js` | Client-trusted booking & payment flow: `POST /bookings` accepts `user_id` and `total_amount` from `req.body`; `Payment.js` orchestrates 4 separate calls (`POST /bookings` → `POST /payments` → `PUT /seats/:id/status` → `POST /tickets`) and generates `qr_code` client-side. |
| 7 | **Medium** | `backend/server.js` | `app.use(cors())` allows all origins; no rate limiting (`express-rate-limit`), no NoSQL injection sanitization, and `bodyParser.json({ limit: '10kb' })` only. |
| 8 | **Medium** | `admin/src/contexts/AuthContext.jsx` | Treats any non-empty `localStorage.getItem('adminToken')` as authenticated without verifying JWT expiration or `role === 'admin'`. |

---

## 4. Database & Concurrency Issues

1. **No Seat Locking or Atomic Reservation:**
   - `Seat` schema only has `{ show_id, seat_number, status }` (`available` / `booked` / `reserved`) with no `locked_by`, `lock_expires_at`, `booking_id`, or `category`/`price`.
   - Two concurrent users can select the same `available` seat, pay, and both attempt to mark it `booked` without atomic `findOneAndUpdate` or MongoDB transactions.
2. **Hard Deletion of Financial & Audit Records:**
   - `backend/models/bookingModel.js` (`cancelBooking`) runs `Ticket.deleteMany`, `Payment.deleteMany`, and `Booking.findByIdAndDelete`, permanently destroying financial and booking history.
3. **Missing Domain Entities:**
   - No `Screen` model (`Theatre -> Screen -> Show -> Seat` hierarchy is missing; `Show` hardcodes 50 seats `A1`–`E10` directly under `theatre_id`).
   - No `Refund` or `AdminLog` collections.
   - `Movie`, `Theatre`, `Show`, `Seat`, `Booking`, `Payment`, `Ticket` schemas have `timestamps: false`.
4. **Missing Indexes:**
   - Only `seatSchema` has a compound unique index (`{ show_id: 1, seat_number: 1 }`) and `User`/`Admin` have unique `email`. Missing indexes on `shows(movie_id, show_time)`, `bookings(user_id, booking_date)`, `payments(booking_id)`, `tickets(ticket_code)`.

---

## 5. Broken Integrations & Frontend/Admin Bugs

1. **Hardcoded Production API URLs:**
   - `frontend/src/services/api.js` and `admin/src/utils/api.js` hardcode `baseURL: 'https://book-my-show-backend-bejg.vercel.app'` instead of reading `REACT_APP_API_URL` / `VITE_API_URL`.
2. **Router `location.state` Fragility (`frontend/src/pages/SeatBooking.js`, `Payment.js`):**
   - Refreshing `/booking/:showId` loses `location.state` (`show`, `movie`, `theatre`), causing `pricePerSeat` to become `0` and `POST /bookings` to fail with `400`.
3. **Auth Hydration Race Condition (`SeatBooking.js`, `BookingHistory.js`, `Profile.js`):**
   - `useEffect` checks `if (!isAuthenticated) navigate('/login')` before `AuthContext` finishes hydrating `loading` state.
4. **Unused & Incomplete Features:**
   - `getTicketByBooking` and `getPaymentByBooking` in `frontend/src/services/api.js` are never called; `BookingHistory.js` hardcodes `"Confirmed"` for every booking and has no QR ticket view.
   - `MovieCard.js` computes fake ratings from `movie.movie_id`.
   - `ManageTheatres.jsx` lacks Delete; `ManageShows.jsx` lacks Edit.
   - `admin/src/contexts/AuthContext.jsx` has 3 ESLint errors (`no-unused-vars`, `react-refresh/only-export-components`, `react-hooks/set-state-in-effect`).
   - `POST /upload` writes to local `uploads/` disk, which is ephemeral on serverless deployments.

---

## 6. Architectural & Code Quality Observations

- **Callback-based legacy model layer:** Models wrap async Mongoose queries in `(err, result)` callbacks (`insertId`, `affectedRows` from an earlier MySQL migration, evidenced by `backend/schema.sql`), making transactions and async service composition difficult.
- **No Service / Validator / Job / Socket layers:** Business logic is mixed into controllers and models; no background job exists for expired seat locks.
- **Automated Tests:** None. `backend/package.json` `"test"` script exits with code `1`. `backend/test.js` and `backend/test_bcrypt.js` are manual scripts.
