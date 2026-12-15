## Hotel-Specific Time Zone Handling

### Objective
Each hotel must follow its own local time zone when validating booking dates.

### Database Changes
- Add a timezone column to the hotels table.
- Store valid IANA time-zone identifiers.
- Preserve existing hotel and booking data through a database migration.

### Expected Behavior

Test Case 1:
- UTC timestamp: 2026-12-14T20:30:00Z
- Hotel timezone: Asia/Kolkata
- Expected hotel-local date: 2026-12-15

Test Case 2:
- UTC timestamp: 2026-12-14T20:30:00Z
- Hotel timezone: America/New_York
- Expected hotel-local date: 2026-12-14

### Booking Validation
- Backend must calculate today's date using the selected hotel's timezone.
- Check-in dates earlier than hotel-local today must be rejected.
- Frontend must use the hotel's local date as its minimum check-in date.

### Seed Data
- Every hotel must have a timezone.
- Seed date generation must follow the agreed date policy.

### Testing
- Test multiple hotel time zones.
- Test UTC-to-local date boundary conversion.
- Test past-date booking rejection.
- Test invalid timezone rejection.
- Verify existing bookings remain intact after migration.