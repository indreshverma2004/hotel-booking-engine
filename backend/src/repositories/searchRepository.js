
const db = require("../config/database");

class SearchRepository {
    searchHotels() {
        return db.prepare(`
            SELECT *
            FROM hotels
        `).all();
    }

    getRoomTypes(hotelId) {
        return db.prepare(`
            SELECT *
            FROM room_types
            WHERE hotel_id = ?
        `).all(hotelId);
    }

    getRoomAvailability(roomTypeId, date) {
        const offered = db.prepare(`
            SELECT rooms_count
            FROM rooms_offered
            WHERE room_type_id = ?
            AND date = ?
        `).get(roomTypeId, date);

        if (!offered) return 0;

        const booked = db.prepare(`
            SELECT COALESCE(SUM(bn.rooms_booked), 0) AS booked
            FROM booking_nights bn
            JOIN bookings b ON b.id = bn.booking_id
            WHERE bn.room_type_id = ?
            AND bn.date = ?
            AND LOWER(b.status) != 'cancelled'
        `).get(roomTypeId, date);

        return Math.max(
            0,
            offered.rooms_count - booked.booked
        );
    }

    getNightlyRate(roomTypeId, date) {
        return db.prepare(`
            SELECT rate
            FROM nightly_rates
            WHERE room_type_id = ?
            AND date = ?
        `).get(roomTypeId, date);
    }
}

module.exports = new SearchRepository();