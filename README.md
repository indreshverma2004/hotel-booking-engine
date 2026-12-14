# Hotel Booking Engine

A multi-hotel booking application built using React, Node.js, Express and SQLite. Guests can explore hotels, search room availability, calculate prices, apply promotions and confirm bookings.

## Project Overview

The Hotel Booking Engine supports multiple hotels through a single application and database.

Each hotel has its own:
- Hotel information and configuration
- Room categories
- Nightly pricing
- Room inventory
- Booking restrictions
- Promotions

The application calculates room availability and booking prices dynamically using database configuration.

## Technology Stack

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- JavaScript
- better-sqlite3

### Database
- SQLite

SQLite was selected as a lightweight relational database that can run locally without requiring a separate database server.

## Project Architecture

The backend follows a layered architecture:

```text
backend/
├── database/
│   └── schema.sql
├── data/
│   ├── hotels.json
│   └── hotel-booking.db
└── src/
    ├── config/
    ├── controllers/
    ├── repositories/
    ├── routes/
    ├── services/
    ├── app.js
    ├── server.js
    └── seed.js
```

The frontend is organized into API services, components and application files.

### Backend responsibilities

- Controllers: Handle HTTP requests and responses.
- Services: Implement business logic and validation.
- Repositories: Execute database queries.
- Routes: Define API endpoints.

## Implemented Features

### Phase 1 – Setup, Configuration and Database Design

- Created React frontend and Node.js backend.
- Configured Express server.
- Implemented SQLite database.
- Designed relational database schema.
- Added seed data for two hotels.
- Configured hotel settings, room categories, prices, inventory and promotions.
- Created hotel listing interface using database data.

### Phase 2 – Search and Pricing

- Implemented hotel details and room category listing.
- Added check-in and check-out selection.
- Added guest and room selection.
- Implemented room availability checks for every night.
- Added maximum stay and booking limit validation.
- Implemented dynamic nightly price calculation.
- Displayed available room categories and total prices.

### Phase 3 – Promotions and Booking

- Added hotel-specific promotions.
- Implemented weekday-based promotion eligibility.
- Added percentage discount calculation.
- Implemented promotion validation API.
- Added booking creation API.
- Generated unique booking references.
- Stored booking details and individual booking-night records.
- Stored booking subtotal, discount and final amount.
- Added booking confirmation interface.
- Implemented backend-side price recalculation.

## API Endpoints

### Hotels

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/hotels` | Retrieve all hotels |
| GET | `/api/hotels/:id` | Retrieve hotel details |
| GET | `/api/hotels/:id/rooms` | Retrieve room categories |
| GET | `/api/hotels/:id/availability` | Search room availability |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bookings` | Create a booking |
| POST | `/api/bookings/validate-promo` | Validate a promotion |
| GET | `/api/bookings` | Retrieve all bookings, if enabled |

## Database Tables

- hotels
- hotel_settings
- room_types
- nightly_rates
- rooms_offered
- promotions
- bookings
- booking_nights
- booking_pricing

## Running the Project

### Prerequisites

- Node.js
- npm

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd hotel-booking-engine
```

### 2. Install backend dependencies

```bash
cd backend
npm install
npm run seed
npm run dev
```

Note: Run the seed command only when intentionally initializing or resetting the development database. It clears existing booking records.

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Current Project Status

| Phase | Description | Status |
|---|---|---|
| Phase 1 | Setup and configuration | Completed |
| Phase 2 | Search and pricing | Completed |
| Phase 3 | Promotions and booking | Implemented and tested |
| Phase 4 | Booking reliability | Pending |

## Upcoming Work – Phase 4

- Idempotency to prevent duplicate bookings.
- Database-level concurrency protection.
- Preventing overbooking.
- Correct HTTP status codes.
- Automated repeated-request and concurrent-booking tests.
- Multi-tenancy isolation verification.

## Out of Scope

The project does not require payment integration, guest accounts, cloud hosting or an admin dashboard.

## Git Versioning

- v1.0.0 – Phase 1: Setup and database configuration
- v2.0.0 – Phase 2: Hotel search and pricing
- v3.0.0 – Phase 3: Promotions and booking
- v4.0.0 – Planned Phase 4 release