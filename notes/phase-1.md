# Phase 1 Notes

## 1. Expected before I built it

- Item: React frontend and Node.js backend.
  Expected result: Both applications should run locally and communicate through APIs.

- Item: Relational database design.
  Expected result: The database should support multiple hotels, room categories, nightly rates, inventory and bookings without requiring separate application code for each hotel.

- Item: Hotel configuration.
  Expected result: Two hotels should be configurable using database records and seed data.

## 2. Why sentences

### Requirement: Backend architecture

- Rule: Controllers handle requests, services contain business rules and repositories communicate with the database.
- Choice: I separated the backend into controllers, services, repositories and routes.
- Alternative: All business logic could have been written directly inside route handlers.
- Failure: Mixing database queries and business logic would make the application harder to maintain.
- Change: A new business rule can be implemented in the service layer without changing unrelated database access code.

### Requirement: SQLite database design

- Rule: Hotel-specific information must be stored as configuration rather than hardcoded.
- Choice: I selected SQLite with relational tables for hotels, settings, room types, rates, inventory, promotions and bookings.
- Alternative: I could have used a separate database for every hotel.
- Failure: Hardcoding hotel information would make adding another hotel require code changes.
- Change: A new hotel can be added through database configuration and seed data.
- Impact: The same application can serve multiple hotels.

## 3. Reflection

1. What happened: I initially considered using PostgreSQL but wanted a simpler local setup. What I did: I implemented SQLite. What it taught me: A relational database does not require a separately running database server.
2. What happened: The application needed to support two hotels. What I did: I designed hotel-specific database relationships. What it taught me: Data relationships are important for multi-tenancy.
3. What happened: The initial setup required several backend layers. What I did: I separated controllers, services and repositories. What it taught me: Separation of responsibilities makes future changes easier.

## 4. My N list

- Designing the relational schema and foreign-key relationships.
- Understanding how room availability should be stored across multiple dates.
- Setting up SQLite and its database initialization process.

## 5. Feedback log

- Initial implementation was developed using SQLite and seed data.
- Further improvements and validation were continued in subsequent phases.