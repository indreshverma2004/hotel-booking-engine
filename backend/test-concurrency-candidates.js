
const db = require("./src/config/database");

try {
    const details = db.prepare(`
        SELECT
            h.id AS hotelId,
            h.name AS hotel,
            h.timezone,
            rt.id AS roomTypeId,
            rt.name AS roomType,
            rt.max_guests_per_room AS maxGuests,
            hs.max_rooms_per_booking AS maxRooms,
            ro.offer_date AS date,
            ro.rooms_count,
            COALESCE((
                SELECT SUM(bn.rooms_booked)
                FROM booking_nights bn
                JOIN bookings b ON b.id = bn.booking_id
                WHERE bn.room_type_id = rt.id
                  AND bn.stay_date = ro.offer_date
                  AND b.status != 'cancelled'
            ), 0) AS booked,
            ro.rooms_count - COALESCE((
                SELECT SUM(bn.rooms_booked)
                FROM booking_nights bn
                JOIN bookings b ON b.id = bn.booking_id
                WHERE bn.room_type_id = rt.id
                  AND bn.stay_date = ro.offer_date
                  AND b.status != 'cancelled'
            ), 0) AS remaining,
            nr.price
        FROM rooms_offered ro
        JOIN room_types rt ON rt.id = ro.room_type_id
        JOIN hotels h ON h.id = rt.hotel_id
        JOIN hotel_settings hs ON hs.hotel_id = h.id
        LEFT JOIN nightly_rates nr
            ON nr.room_type_id = rt.id
            AND nr.rate_date = ro.offer_date
        WHERE rt.id = 6
          AND ro.offer_date = '2027-01-15'
    `).get();

    console.log(details);
} catch (error) {
    console.error(error);
} finally {
    db.close();
}
