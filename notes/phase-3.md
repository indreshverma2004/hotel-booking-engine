# Phase 3 Notes

## 1. Expected before I built it

- Item: Hotel-specific promotions.
  Expected result: Each hotel should have its own promotions, and eligible stays should receive the configured percentage discount.

- Item: Promotion validation.
  Expected result: The backend should verify the promotion and calculate the discounted price.

- Item: Booking creation.
  Expected result: A guest should be able to confirm a booking and receive a unique booking reference with the correct final price.

## 2. Why sentences

### Requirement: Promotion eligibility

- Rule: Long Weekend requires Friday, Saturday and Sunday nights. Short Weekend requires at least one Saturday or Sunday night.
- Choice: I stored promotion names, eligible weekdays and discount percentages in hotel configuration.
- Alternative: Promotion rules could have been hardcoded separately for each hotel.
- Failure: Hardcoded rules would make it difficult to configure new promotions without changing application code.
- Change: Promotion eligibility is calculated using the configured weekdays and actual stay dates.
- Impact: Different hotels can have different promotion percentages while using the same application logic.

### Requirement: Consistent booking price

- Rule: The booking price must be calculated again by the backend.
- Choice: I reused the booking quote calculation when creating a booking.
- Alternative: The frontend could send the final price directly to the backend.
- Failure: A modified frontend request could submit an incorrect price.
- Change: The backend independently calculates subtotal, discount and final amount.
- Impact: Booking prices are based on database rates and configured promotions.

### Requirement: Booking creation

- Rule: A confirmed booking must have a unique reference and reserve the requested nights.
- Choice: I created booking and booking-night records and stored pricing separately.
- Alternative: Only storing check-in and check-out dates in the booking record would provide less detail about individual reserved nights.
- Failure: Incorrect or incomplete booking records could affect future availability calculations.
- Change: Each booking stores its individual booked nights and pricing information.
- Impact: The system can track the booking amount and the nights reserved.

## 3. Reflection

1. What happened: Promotion validation initially failed because the code interpreted weekday names as numeric stay durations. What I did: I corrected the logic to compare configured weekdays with the actual nights in the stay. What it taught me: Data representation must match the business rule being implemented.
2. What happened: The booking flow needed to store more than guest and date information. What I did: I added booking pricing and booking-night records. What it taught me: A booking needs enough information to support pricing and inventory tracking.
3. What happened: The application needed to show the guest the result of a successful booking. What I did: I implemented a booking confirmation screen with a generated reference and pricing details. What it taught me: A complete booking flow needs both backend persistence and clear frontend feedback.

## 4. My N list

- Implementing promotion eligibility using weekdays.
- Understanding how to store booking pricing separately from booking details.
- Handling booking creation across multiple database tables.
- Understanding why backend price recalculation is necessary.

## 5. Feedback log

- Corrected promotion eligibility logic after testing revealed that weekday names were being converted to numbers.
- Verified promotion discounts using valid weekend dates.
- Continued using the existing SQLite database and layered backend architecture.
- Booking creation and promotion validation are working in the current implementation.