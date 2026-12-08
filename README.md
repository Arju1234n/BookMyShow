# 🎬 CineBook — Smart Movie Ticket Booking & Theatre Management Platform

> **Your Movies. Your Seats. Your Experience.**
>
> A full-stack web application enabling users to browse movies, view showtimes, select seats, make payments, and receive digital tickets — all managed through a dedicated admin panel.

## 🌐 Live Project Links

- **Customer Website:** https://cinebook-user.netlify.app
- **Admin Panel:** https://cinebook-admin.netlify.app
- **GitHub Repository:** https://github.com/Arju1234n/CineBook-Full-Stack-Movie-Ticket-Booking-Theatre-Management-System

---

## 📌 Problem Statement

In the current era of digital entertainment, moviegoers face challenges with manual ticket purchasing — long queues at counters, unavailability of preferred seats, and no real-time show information. Theatre managers, on the other hand, struggle with manual record-keeping of bookings, payments, and occupancy tracking.

**CineBook** solves these problems by providing:

- **For Users**: A seamless digital platform to browse movies, check showtimes across theatres, interactively select seats, make secure payments, and receive QR-code-enabled digital tickets.
- **For Admins**: A powerful dashboard to manage movies, theatres, show schedules, view all bookings, and monitor platform statistics in real-time.

### Key Objectives
| # | Objective | Status |
|---|-----------|--------|
| 1 | Eliminate manual ticket booking queues | ✅ |
| 2 | Real-time seat availability tracking | ✅ |
| 3 | Secure user authentication & authorization | ✅ |
| 4 | Digital ticket generation with QR codes | ✅ |
| 5 | Centralized admin management panel | ✅ |
| 6 | Multi-payment method support | ✅ |
| 7 | Booking cancellation with automatic seat release | ✅ |

---

## 🏗 System Architecture & Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│  ┌─────────────────────┐      ┌──────────────────────────┐     │
│  │   User Frontend     │      │    Admin Dashboard        │     │
│  │   (React + CRA)     │      │    (React + Vite)         │     │
│  │   Port: 3000        │      │    Port: 5173             │     │
│  └────────┬────────────┘      └────────────┬─────────────┘     │
└───────────┼────────────────────────────────┼───────────────────┘
            │          HTTP / REST           │
            ▼                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      SERVER LAYER                               │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Express.js Backend (Port: 5000)             │   │
│  │  ┌──────────┬────────────┬───────────┬──────────────┐   │   │
│  │  │  Routes  │Controllers │  Models   │  Middleware   │   │   │
│  │  │  (11)    │   (10)     │   (9)     │  Auth + Error │   │   │
│  │  └──────────┴────────────┴───────────┴──────────────┘   │   │
│  └─────────────────────────┬───────────────────────────────┘   │
└────────────────────────────┼───────────────────────────────────┘
                             │  mongoose driver
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                     DATABASE LAYER                              │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │             MongoDB (movie_booking_db)                   │   │
│  │   9 Collections: users, admins, movies, theatres,        │   │
│  │                 shows, seats, bookings, payments,        │   │
│  │                 tickets                                  │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Application Workflow (End-to-End)

```
┌──────┐     ┌──────────┐     ┌────────────┐     ┌──────────┐     ┌─────────┐     ┌────────┐
│ User │────▶│ Register │────▶│ Browse     │────▶│ Select   │────▶│ Choose  │────▶│ Make   │
│      │     │ / Login  │     │ Movies     │     │ Showtime │     │ Seats   │     │Payment │
└──────┘     └──────────┘     └────────────┘     └──────────┘     └─────────┘     └───┬────┘
                                                                                      │
                                                              ┌──────────┐            │
                                                              │  Get QR  │◀───────────┘
                                                              │  Ticket  │
                                                              └──────────┘
```

**Step-by-step**:
1. **User Registration** — User signs up with name, email, and password (hashed with bcrypt).
2. **User Login** — Credentials are verified, and a JWT token is issued (valid for 7 days).
3. **Browse Movies** — Users can view all available movies with posters, genres, and languages. Search and filter by language are supported.
4. **Select Showtime** — For a chosen movie, users see available shows with theatre name, location, time, and price.
5. **Choose Seats** — An interactive 5×10 seat grid (A1–E10) shows real-time availability. Users can select multiple seats.
6. **Make Payment** — Payment is processed with support for Credit Card, Debit Card, UPI, Net Banking, and Cash.
7. **Receive Ticket** — A digital ticket with QR code is generated automatically upon successful payment.
8. **View History** — Users can view all past bookings and cancel upcoming ones (seats are auto-released).

---

## 🖥 Frontend Description

### User-Facing Frontend (`/frontend`)

| Technology | Version |
|------------|---------|
| React | 19.x |
| React Router DOM | 7.x |
| Axios | 1.x |
| React Icons | 5.x |
| Create React App | 5.x |

#### Pages & Features

| Page | Route | Description |
|------|-------|-------------|
| **Home** | `/` | Hero section with dynamic platform stats (movies, theatres, bookings, users, revenue) fetched from the backend |
| **Login** | `/login` | Email/password authentication with JWT token storage |
| **Register** | `/register` | New user registration with form validation |
| **Movies** | `/movies` | Movie catalog with search by title and filter by language |
| **Show Details** | `/movies/:movieId` | Available showtimes with theatre info, pricing, and date/time |
| **Seat Booking** | `/booking/:showId` | Interactive seat map (5 rows × 10 columns) with real-time availability |
| **Payment** | `/payment` | Multi-method payment form (Credit Card, Debit Card, UPI, Net Banking, Cash) |
| **Booking History** | `/bookings` | View all bookings with cancel functionality |
| **Profile** | `/profile` | User profile management with edit capability |

#### Key Components
- **Navbar** — Responsive navigation bar with authentication-aware links
- **MovieCard** — Reusable movie display card with poster, genre, language, and duration
- **SeatSelector** — Interactive seat grid with color-coded availability
- **Loader** — Loading spinner component for async operations

#### State Management
- **AuthContext** — Manages user authentication state across the app using React Context API
- JWT tokens stored in `localStorage` for persistent sessions
- Axios interceptors auto-attach tokens and handle 401 unauthorized responses

### Admin Dashboard (`/admin`)

| Technology | Version |
|------------|---------|
| React | 19.x |
| Vite | 8.x |
| React Router DOM | 7.x |
| Lucide React | Icons |
| Axios | 1.x |

#### Pages & Features

| Page | Route | Description |
|------|-------|-------------|
| **Admin Login** | `/login` | Secure admin-only authentication |
| **Dashboard** | `/` | Real-time statistics overview (movies, theatres, bookings, shows, users, revenue) |
| **Manage Movies** | `/movies` | Add, edit, delete movies with poster upload |
| **Manage Theatres** | `/theatres` | Add and manage theatre listings |
| **Manage Shows** | `/shows` | Schedule shows by linking movies to theatres with time and pricing |
| **View Bookings** | `/bookings` | View all customer bookings with user, movie, theatre, seats, and amount details |

#### Security
- Protected routes using `ProtectedRoute` wrapper component
- Admin role verification via JWT middleware on backend

---

## ⚙️ Backend Details

### Tech Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Runtime | Node.js | Server-side JavaScript execution |
| Framework | Express.js 5.x | Web framework for REST API |
| Database | MongoDB | Document data storage |
| ODM | Mongoose | MongoDB object modeling |
| Authentication | JWT (jsonwebtoken) | Stateless token-based auth |
| Password Hashing | bcryptjs | Secure password storage |
| File Uploads | Multer | Movie poster image uploads |
| Security | Helmet | HTTP security headers |
| Logging | Morgan | Request/response logging |
| Environment | dotenv | Environment variable management |

### Project Structure (MVC Pattern)

```
backend/
├── server.js              # App entry point, middleware setup, route mounting
├── db.js                  # MongoDB connection (Mongoose)
├── schema.sql             # Legacy MySQL schema (not used)
├── .env                   # Environment variables
│
├── Routes/                # Route definitions (11 files)
│   ├── authRoutes.js      # POST /register, POST /login, GET/PUT /profile
│   ├── adminRoutes.js     # POST /register, POST /login
│   ├── movieRoutes.js     # GET /, POST /, PUT /:id, DELETE /:id
│   ├── theatreRoutes.js   # GET /, POST /, DELETE /:id
│   ├── showRoutes.js      # GET /, GET /movie/:id, POST /, DELETE /:id
│   ├── seatRoutes.js      # GET /show/:id, POST /, PUT /:id/status
│   ├── bookingRoutes.js   # GET /, GET /user/:id, POST /, DELETE /:id
│   ├── paymentRoutes.js   # GET /booking/:id, POST /, PUT /:id/status
│   ├── ticketRoutes.js    # GET /booking/:id, POST /
│   ├── uploadRoutes.js    # POST /poster (multipart file upload)
│   └── statsRoutes.js     # GET / (aggregate statistics)
│
├── controllers/           # Business logic (10 files)
│   ├── authController.js      # register, login, getProfile, updateProfile
│   ├── adminController.js     # register, login
│   ├── movieController.js     # getAllMovies, createMovie, updateMovie, deleteMovie
│   ├── theatreController.js   # getAllTheatres, createTheatre, deleteTheatre
│   ├── showController.js      # getAllShows, getShowsByMovie, createShow, deleteShow
│   ├── seatController.js      # getSeatsForShow, addSeat, updateSeatStatus
│   ├── bookingController.js   # getAllBookings, getBookingsByUser, createBooking, cancelBooking
│   ├── paymentController.js   # getPaymentByBooking, processPayment, updatePaymentStatus
│   ├── ticketController.js    # getTicketByBooking, generateTicket
│   └── statsController.js     # getStats
│
├── models/                # Database query layer (9 files)
│   ├── userModel.js       # create, findByEmail, findById, updateProfile
│   ├── adminModel.js      # create, findByEmail
│   ├── movieModel.js      # getAll, create, update, deleteById (cascade)
│   ├── theatreModel.js    # getAll, create, deleteById
│   ├── showModel.js       # getAll, getByMovieRow, create, deleteById (cascade)
│   ├── seatModel.js       # getByShow, create, updateStatus
│   ├── bookingModel.js    # getAll, getByUser, create, cancelBooking (cascade)
│   ├── paymentModel.js    # getByBooking, create, updateStatus
│   └── ticketModel.js     # getByBooking, create
│
├── middleware/            # Express middleware (2 files)
│   ├── authMiddleware.js  # protect (JWT verify), adminProtect (role check)
│   └── errorMiddleware.js # notFound (404), errorHandler (500)
│
└── uploads/               # Uploaded poster images (served statically)
```

### API Endpoints (Complete Reference)

| Category | Method | Endpoint | Auth | Description |
|----------|--------|----------|------|-------------|
| **Auth** | POST | `/auth/register` | — | Register new user |
| | POST | `/auth/login` | — | Login and receive JWT |
| | GET | `/auth/profile/:userId` | User | Get user profile |
| | PUT | `/auth/profile/:userId` | User | Update user profile |
| **Admin** | POST | `/admin/register` | — | Register new admin |
| | POST | `/admin/login` | — | Admin login |
| **Movies** | GET | `/movies` | — | List all movies |
| | POST | `/movies` | Admin | Add a new movie |
| | PUT | `/movies/:movieId` | Admin | Update movie details |
| | DELETE | `/movies/:movieId` | Admin | Delete movie (cascades) |
| **Theatres** | GET | `/theatres` | — | List all theatres |
| | POST | `/theatres` | Admin | Add a theatre |
| | DELETE | `/theatres/:theatreId` | Admin | Delete a theatre |
| **Shows** | GET | `/shows` | — | List all shows (with joins) |
| | GET | `/shows/movie/:movieId` | — | Shows for a specific movie |
| | POST | `/shows` | Admin | Create show + auto-generate 50 seats |
| | DELETE | `/shows/:showId` | Admin | Delete show (cascades seats) |
| **Seats** | GET | `/seats/show/:showId` | — | Get seat layout for a show |
| | POST | `/seats` | Admin | Add a seat manually |
| | PUT | `/seats/:seatId/status` | User | Update seat status |
| **Bookings** | GET | `/bookings` | Admin | View all bookings |
| | GET | `/bookings/user/:userId` | User | User's booking history |
| | POST | `/bookings` | User | Create a new booking |
| | DELETE | `/bookings/:bookingId` | User | Cancel booking (releases seats) |
| **Payments** | GET | `/payments/booking/:bookingId` | User | Get payment for a booking |
| | POST | `/payments` | User | Process a payment |
| | PUT | `/payments/:paymentId/status` | Admin | Update payment status |
| **Tickets** | GET | `/tickets/booking/:bookingId` | User | Get ticket for a booking |
| | POST | `/tickets` | User | Generate a ticket |
| **Uploads** | POST | `/upload/poster` | Admin | Upload movie poster image |
| **Stats** | GET | `/stats` | — | Get aggregate platform statistics |

### Middleware Pipeline

```
Request → Helmet (Security) → Morgan (Logging) → CORS → Body Parser → 
Auth Middleware (JWT) → Controller → Model → MongoDB → Response
```

---

## 📊 Database Design

### Entity Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : makes
    ADMINS ||--o{ MOVIES : manages
    MOVIES ||--o{ SHOWS : has
    THEATRES ||--o{ SHOWS : hosts
    SHOWS ||--o{ SEATS : contains
    SHOWS ||--o{ BOOKINGS : schedules
    BOOKINGS ||--|| PAYMENTS : processed_by
    BOOKINGS ||--o{ TICKETS : generates
    
    USERS {
        int user_id PK
        varchar name
        varchar email UK
        varchar password
        timestamp created_at
    }
    
    ADMINS {
        int admin_id PK
        varchar name
        varchar email
        varchar password
    }
    
    MOVIES {
        int movie_id PK
        varchar title
        varchar genre
        varchar language
        int duration
        date release_date
        varchar poster_url
    }
    
    THEATRES {
        int theatre_id PK
        varchar name
        varchar location
    }
    
    SHOWS {
        int show_id PK
        int movie_id FK
        int theatre_id FK
        datetime show_time
        decimal price
    }
    
    SEATS {
        int seat_id PK
        int show_id FK
        varchar seat_number
        varchar status
    }
    
    BOOKINGS {
        int booking_id PK
        int user_id FK
        int show_id FK
        timestamp booking_date
        decimal total_amount
    }
    
    PAYMENTS {
        int payment_id PK
        int booking_id FK
        decimal amount
        varchar payment_method
        varchar payment_status
    }
    
    TICKETS {
        int ticket_id PK
        int booking_id FK
        varchar seat_number
        text qr_code
    }
```

### Table Structure Details

#### 1. `users` — Registered Platform Users
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `user_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique user identifier |
| `name` | VARCHAR(100) | — | Full name of the user |
| `email` | VARCHAR(100) | UNIQUE | Login email (no duplicates) |
| `password` | VARCHAR(255) | — | Bcrypt-hashed password |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Registration date |

#### 2. `admins` — Platform Administrators
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `admin_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique admin identifier |
| `name` | VARCHAR(100) | — | Admin name |
| `email` | VARCHAR(100) | — | Admin email |
| `password` | VARCHAR(255) | — | Bcrypt-hashed password |

#### 3. `movies` — Movie Catalog
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `movie_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique movie identifier |
| `title` | VARCHAR(200) | — | Movie title |
| `genre` | VARCHAR(100) | — | Genre (Action, Drama, etc.) |
| `language` | VARCHAR(50) | — | Language (Hindi, English, etc.) |
| `duration` | INT | — | Duration in minutes |
| `release_date` | DATE | — | Theatrical release date |
| `poster_url` | VARCHAR(500) | — | Path to uploaded poster image |

#### 4. `theatres` — Theatre/Cinema Halls
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `theatre_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique theatre identifier |
| `name` | VARCHAR(150) | — | Theatre name |
| `location` | VARCHAR(150) | — | Theatre location/city |

#### 5. `shows` — Movie Screenings
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `show_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique show identifier |
| `movie_id` | INT | FOREIGN KEY → movies(movie_id) | Which movie is being shown |
| `theatre_id` | INT | FOREIGN KEY → theatres(theatre_id) | Where it's being shown |
| `show_time` | DATETIME | — | Date and time of screening |
| `price` | DECIMAL(10,2) | — | Ticket price per seat |

#### 6. `seats` — Individual Seats Per Show
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `seat_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique seat identifier |
| `show_id` | INT | FOREIGN KEY → shows(show_id) | Which show this seat belongs to |
| `seat_number` | VARCHAR(10) | — | Seat label (e.g., A1, B5, E10) |
| `status` | VARCHAR(20) | DEFAULT 'available' | `available` / `booked` / `reserved` |

#### 7. `bookings` — User Reservations
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `booking_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique booking identifier |
| `user_id` | INT | FOREIGN KEY → users(user_id) | Who made the booking |
| `show_id` | INT | FOREIGN KEY → shows(show_id) | Which show was booked |
| `booking_date` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | When the booking was made |
| `total_amount` | DECIMAL(10,2) | — | Total payment amount |

#### 8. `payments` — Payment Records
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `payment_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique payment identifier |
| `booking_id` | INT | FOREIGN KEY → bookings(booking_id) | Associated booking |
| `amount` | DECIMAL(10,2) | — | Amount paid |
| `payment_method` | VARCHAR(50) | — | Credit Card / Debit Card / UPI / Net Banking / Cash |
| `payment_status` | VARCHAR(20) | — | `pending` / `completed` / `failed` / `refunded` |

#### 9. `tickets` — Digital Tickets
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `ticket_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique ticket identifier |
| `booking_id` | INT | FOREIGN KEY → bookings(booking_id) | Associated booking |
| `seat_number` | VARCHAR(10) | — | Assigned seat label |
| `qr_code` | TEXT | — | QR code data for digital ticket |

### Database Normalization

The schema is designed in **Third Normal Form (3NF)**:

| Normal Form | How It's Achieved |
|-------------|-------------------|
| **1NF** | All tables have primary keys; each column stores atomic values. No repeating groups (e.g., each seat and ticket is a separate row). |
| **2NF** | All non-key attributes are fully dependent on the primary key. In `shows`, both `show_time` and `price` depend entirely on `show_id`. |
| **3NF** | No transitive dependencies. Theatre details (name, location) are stored in `theatres` table, not duplicated in `shows`. Similarly, user details are in `users`, not in `bookings`. |

### Foreign Key Relationships

```
users.user_id        ──── 1:N ────  bookings.user_id
movies.movie_id      ──── 1:N ────  shows.movie_id
theatres.theatre_id  ──── 1:N ────  shows.theatre_id
shows.show_id        ──── 1:N ────  seats.show_id
shows.show_id        ──── 1:N ────  bookings.show_id
bookings.booking_id  ──── 1:1 ────  payments.booking_id
bookings.booking_id  ──── 1:N ────  tickets.booking_id
```

---

## 🧮 SQL Queries Used

### 1. Aggregate Statistics (Sub-queries)
```sql
SELECT 
    (SELECT COUNT(*) FROM movies) AS total_movies,
    (SELECT COUNT(*) FROM theatres) AS total_theatres,
    (SELECT COUNT(*) FROM bookings) AS total_bookings,
    (SELECT COUNT(*) FROM shows) AS total_shows,
    (SELECT COUNT(*) FROM users) AS total_users,
    (SELECT COALESCE(SUM(total_amount), 0) FROM bookings) AS total_revenue;
```

### 2. Booking History with 4-Way JOIN + GROUP_CONCAT
```sql
SELECT bookings.*, shows.show_time, 
       movies.title AS movie_title, theatres.name AS theatre_name,
       GROUP_CONCAT(tickets.seat_number ORDER BY tickets.seat_number SEPARATOR ', ') AS seat_numbers,
       COUNT(tickets.ticket_id) AS ticket_count
FROM bookings
JOIN shows ON bookings.show_id = shows.show_id
JOIN movies ON shows.movie_id = movies.movie_id
JOIN theatres ON shows.theatre_id = theatres.theatre_id
LEFT JOIN tickets ON bookings.booking_id = tickets.booking_id
WHERE bookings.user_id = ?
GROUP BY bookings.booking_id
ORDER BY bookings.booking_date DESC;
```

### 3. Show Listing with Multi-Table JOIN
```sql
SELECT shows.*, movies.title, movies.language, 
       theatres.name AS theatre_name, theatres.location
FROM shows 
JOIN movies ON shows.movie_id = movies.movie_id 
JOIN theatres ON shows.theatre_id = theatres.theatre_id;
```

### 4. Cascade Delete (Movie → Shows → Seats)
```sql
-- Step 1: Delete seats for all shows of this movie
DELETE FROM seats WHERE show_id IN (SELECT show_id FROM shows WHERE movie_id = ?);
-- Step 2: Delete all shows for this movie
DELETE FROM shows WHERE movie_id = ?;
-- Step 3: Delete the movie itself
DELETE FROM movies WHERE movie_id = ?;
```

### 5. Booking Cancellation with Seat Release
```sql
-- Step 1: Get seat numbers from tickets
SELECT seat_number FROM tickets WHERE booking_id = ?;
-- Step 2: Get show_id from booking
SELECT show_id FROM bookings WHERE booking_id = ?;
-- Step 3: Free the seats
UPDATE seats SET status = 'available' WHERE show_id = ? AND seat_number IN (?);
-- Step 4: Delete tickets
DELETE FROM tickets WHERE booking_id = ?;
-- Step 5: Delete payments
DELETE FROM payments WHERE booking_id = ?;
-- Step 6: Delete booking
DELETE FROM bookings WHERE booking_id = ?;
```

### 6. Bulk Seat Generation
```js
// Auto-generate 50 seats (A-E rows, 1-10 columns) when a show is created.
const rows = ['A', 'B', 'C', 'D', 'E'];
const seats = rows.flatMap((row) =>
  Array.from({ length: 10 }, (_, i) => ({
    seat_number: `${row}${i + 1}`,
    status: 'available'
  }))
);
```

---

## 🚀 Setup & Installation

### Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB** (local or Atlas)
- **npm** (comes with Node.js)

### 1. Clone the Repository
```bash
git clone https://github.com/Arju1234n/CineBook-Full-Stack-Movie-Ticket-Booking-Theatre-Management-System.git
cd CineBook-Full-Stack-Movie-Ticket-Booking-Theatre-Management-System
```

### 2. Database Setup
Ensure your MongoDB instance is running, then set the connection string in `.env`.

### 3. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:
```env
MONGO_URI=mongodb://localhost:27017/movie_booking_db
JWT_SECRET=your_secret_key_here
PORT=5000
```

Start the backend server:
```bash
npm start        # Production mode
npm run dev      # Development mode (with nodemon auto-restart)
```

### 4. Frontend Setup (User App)
```bash
cd frontend
npm install
npm start        # Runs on http://localhost:3000
```

### 5. Admin Panel Setup
```bash
cd admin
npm install
npm run dev      # Runs on http://localhost:5173
```

---

## 🛡 Security Features

| Feature | Implementation |
|---------|---------------|
| Password Hashing | Bcrypt with 10 salt rounds |
| Token-based Auth | JWT with 7-day expiry |
| Role-based Access | `protect` & `adminProtect` middleware |
| Security Headers | Helmet.js (XSS, CSRF, clickjacking protection) |
| Input Validation | Server-side validation on all endpoints |
| Request Logging | Morgan dev logger |
| Body Size Limit | 10KB JSON payload limit |
| CORS | Cross-origin requests enabled |

---

## 📁 Complete Project Structure

```
Book-My-Show/
│
├── backend/                          # Express.js REST API
│   ├── server.js                     # Entry point
│   ├── db.js                         # MongoDB connection (Mongoose)
│   ├── schema.sql                    # Legacy MySQL schema (not used)
│   ├── Routes/        (11 files)     # API route definitions
│   ├── controllers/   (10 files)     # Business logic
│   ├── models/         (9 files)     # Database queries
│   ├── middleware/      (2 files)    # Auth & error handling
│   └── uploads/                      # Poster images
│
├── frontend/                         # React User App (CRA)
│   └── src/
│       ├── App.js                    # Router configuration
│       ├── pages/      (9 pages)     # Page components
│       ├── components/ (4 files)     # Reusable UI components
│       ├── services/   (api.js)      # Axios API layer
│       └── context/    (AuthContext) # Authentication state
│
├── admin/                            # React Admin Panel (Vite)
│   └── src/
│       ├── App.jsx                   # Router + protected routes
│       ├── pages/      (6 pages)     # Admin page components
│       ├── components/ (Layout)      # Sidebar layout
│       └── contexts/   (AuthContext) # Admin auth state
│
├── docs/                             # Engineering Audit & Upgrade Docs
│   ├── PROJECT_AUDIT.md              # Phase 1 codebase & security audit
│   ├── IMPLEMENTATION_PLAN.md        # 10-phase upgrade roadmap
│   └── UPDATED_ARCHITECTURE.md       # Target CineBook system architecture
│
└── README.md                         # This file
```

---

## 📋 Engineering Upgrade Documentation

- [Project Audit](docs/PROJECT_AUDIT.md)
- [Implementation Plan](docs/IMPLEMENTATION_PLAN.md)
- [Updated Architecture](docs/UPDATED_ARCHITECTURE.md)

---

## 👨‍💻 Author

**Arjun Kumar Gond**

---

## 📄 License

This project is built for academic/educational purposes.
