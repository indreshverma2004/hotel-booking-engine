# Phase 2 Notes

## 1. Expected before I built it

- Item: Hotel search functionality.
  Expected result: Guests should be able to select dates, guests and rooms and see suitable room categories.

- Item: Availability calculation.
  Expected result: A room category should appear only when enough rooms are available on every night of the requested stay.

- Item: Price calculation.
  Expected result: The total should be calculated by adding the nightly prices and multiplying by the number of rooms.

## 2. Why sentences

### Requirement: Room availability

- Rule: Requested rooms must be available on every night of the stay.
- Choice: I checked room inventory against existing bookings for each date.
- Alternative: Checking only the first night would be insufficient.
- Failure: A room category could appear available even if one night in the middle of the stay is fully booked.
- Change: Availability is calculated using the complete list of stay dates.
- Impact: Guests only see room categories that satisfy their complete stay requirements.

### Requirement: Price calculation

- Rule: The total price is the sum of each night's rate multiplied by the requested rooms.
- Choice: I calculate the price using nightly rates stored in SQLite.
- Alternative: I could have used a fixed price for the entire stay.
- Failure: A fixed price would produce incorrect totals when nightly rates differ.
- Change: The calculation uses each individual night's rate.
- Impact: The displayed price reflects the actual selected dates and room quantity.

### Requirement: Search validation

- Rule: Invalid dates, guest counts and room quantities must be rejected.
- Choice: I implemented validation in the backend.
- Alternative: Frontend-only validation would be insufficient.
- Failure: Invalid requests could reach the database.
- Change: Validation happens before availability and price calculations.
- Impact: The search API handles invalid requests more reliably.

## 3. Reflection

1. What happened: The search needed to consider multiple nights. What I did: I implemented date-by-date availability checks. What it taught me: Availability for a multi-night stay depends on every individual night.
2. What happened: Room prices could vary by date. What I did: I calculated the total using nightly rates. What it taught me: Booking calculations must use the actual dates rather than a fixed room price.
3. What happened: The frontend and backend both needed validation. What I did: I implemented backend checks and connected them to the search interface. What it taught me: Backend validation is essential even when the frontend already validates input.

## 4. My N list

- Handling availability across a multi-night stay.
- Calculating total prices from individual nightly rates.
- Understanding how existing bookings affect available inventory.

## 5. Feedback log

- Continued the database-driven approach from Phase 1.
- Preserved the controller-service-repository architecture.
- Added search and pricing functionality without replacing the existing database design.