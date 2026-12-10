
const db = require("../config/database");

class AvailabilityRepository {

    getRoomTypes(hotelId) {
        return db.prepare(`
            SELECT *
            FROM room_types
            WHERE hotel_id = ?
        `).all(hotelId);
    }

    getHotelSettings(hotelId) {
        return db.prepare(`
            SELECT *
            FROM hotel_settings
            WHERE hotel_id = ?
        `).get(hotelId);
    }

    getAvailability(roomTypeId, date) {

        const offered = db.prepare(`
            SELECT COALESCE(SUM(rooms_count), 0) AS total
            FROM rooms_offered
            WHERE room_type_id = ?
            AND offer_date = ?
        `).get(roomTypeId, date);

        const booked = db.prepare(`
            SELECT COALESCE(SUM(bn.rooms_booked), 0) AS total
            FROM booking_nights bn
            JOIN bookings b ON b.id = bn.booking_id
            WHERE bn.room_type_id = ?
            AND bn.stay_date = ?
            AND LOWER(b.status) != 'cancelled'
        `).get(roomTypeId, date);

        return Math.max(0, offered.total - booked.total);
    }

    getRate(roomTypeId, date) {
        return db.prepare(`
            SELECT price
            FROM nightly_rates
            WHERE room_type_id = ?
            AND rate_date = ?
        `).get(roomTypeId, date);
    }

    getHotelById(hotelId) {
        return db.prepare(`
            SELECT *
            FROM hotels
            WHERE id = ?
        `).get(hotelId);
    }
}

module.exports = new AvailabilityRepository();
