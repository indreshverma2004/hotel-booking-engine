# Phase 4: Booking Reliability

## Objective

Improve the reliability and consistency of the hotel booking engine by implementing idempotent booking requests, concurrency protection, transaction safety, hotel-specific timezones, and multi-tenancy isolation.

## 1. Idempotency

Implemented idempotency using the `Idempotency-Key` HTTP header.

- Every booking request requires a valid idempotency key.
- A request hash is generated using normalized booking details.
- Repeating a request with the same key and same payload returns the original booking.
- Reusing the same key with a different payload returns HTTP 409 Conflict.
- Idempotency records are stored in the SQLite database.
- Booking creation and idempotency record insertion happen in the same transaction.

### Expected behavior

| Scenario | Expected result |
|---|---|
| New key and valid booking | HTTP 201 |
| Same key and same payload | Original booking returned |
| Same key and different payload | HTTP 409 |

## 2. Concurrency Protection

Implemented database-level inventory protection.

- Booking creation uses a SQLite immediate transaction.
- Inventory is rechecked inside the transaction before inserting a booking.
- A database trigger prevents room overbooking.
- Cancelled bookings are excluded from booked inventory calculations.

### Test performed

Sent 20 simultaneous booking requests for the last available room.

| Result | Count |
|---|---:|
| Successful bookings | 1 |
| HTTP 409 responses | 19 |
| Other failures | 0 |

**Result:** Passed. Exactly one request successfully booked the last available room.

Database verification also confirmed that only one booking and its corresponding booking-night record were created.

## 3. Transaction Safety

Booking creation is performed atomically.

The following operations execute inside one database transaction:

1. Check idempotency record.
2. Recheck room availability.
3. Insert booking.
4. Insert booking-night records.
5. Insert booking pricing.
6. Insert idempotency record.

If any operation fails, the complete transaction is rolled back.

### Test performed

Forced an error while inserting the second night of a multi-night booking.

Verified that no records remained in:

- `bookings`
- `booking_nights`
- `booking_pricing`
- `idempotency_keys`

**Result:** Passed. The complete transaction was rolled back.

## 4. Hotel-Specific Timezones

Each hotel stores its own IANA timezone.

- Added a `timezone` column to the hotels table.
- Default timezone: `Asia/Kolkata`.
- Existing hotel records were migrated.
- Backend booking validation uses the hotel's local date.
- Frontend date validation uses the selected hotel's timezone.
- UTC timestamps are used as the underlying time reference.
- Booking dates remain in `YYYY-MM-DD` format.

### Deterministic test

Fixed UTC timestamp: `2026-12-14T20:30:00Z`.

| Timezone | Expected local date |
|---|---|
| Asia/Kolkata | 2026-12-15 |
| America/New_York | 2026-12-14 |

Also tested past-date rejection, valid-date acceptance, and invalid timezone configuration.

**Result:** Passed.

## 5. Multi-Tenancy Isolation

Verified that hotel-specific resources cannot be accessed through another hotel's identifiers.

- Hotel settings are queried using `hotel_id`.
- Room types are queried using both `room_type_id` and `hotel_id`.
- Promotions are queried using `hotel_id`.
- Room availability is calculated using the requested room type.
- Nightly rates are associated with the requested room type.
- Booking records store the corresponding hotel and room type IDs.

### Test performed

Attempted to create a booking using Hotel 1's ID and a room type belonging to Hotel 2.

**Expected result:** HTTP 404.

**Actual result:** Request rejected with the room ownership validation error.

**Result:** Passed.

## 6. Stale Availability Protection

Search results and selected rooms are cleared when relevant search inputs change.

This prevents users from booking using outdated availability or pricing information.

**Result:** Implemented and tested.

## 7. Phase 4 Scope

Included:

- Idempotent booking requests.
- Concurrency-safe inventory management.
- Atomic booking transactions.
- Hotel-specific timezone handling.
- Multi-tenancy isolation.
- Stale availability protection.

Excluded:

- Payment gateway integration.
- Admin dashboard.
- Guest account management.
- Production hosting.

## 8. Testing Summary

| Feature | Status |
|---|---|
| Idempotency replay | Passed |
| Idempotency payload conflict | Passed |
| Concurrent booking protection | Passed |
| Database verification | Passed |
| Multi-night transaction rollback | Passed |
| Hotel-specific timezone handling | Passed |
| Cross-hotel room isolation | Passed |
| Stale availability protection | Passed |

## 9. Remaining Work

- Complete final regression testing of Phases 1–3.
- Verify booking creation and retrieval after Phase 4 changes.
- Verify valid and invalid promotion scenarios.
- Review the complete Phase 4 pull request before merging.

**Phase 4 implementation and targeted reliability tests are complete. Final regression testing and review remain before release.**
