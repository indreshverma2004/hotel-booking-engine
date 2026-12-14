
const db = require("../config/database");

class BookingRepository {
    getHotel(hotelId) {
        return db.prepare(`
            SELECT * FROM hotels WHERE id = ?
        `).get(hotelId);
    }

    getHotelSettings(hotelId) {
        return db.prepare(`
            SELECT * FROM hotel_settings WHERE hotel_id = ?
        `).get(hotelId);
    }

    getRoomType(roomTypeId, hotelId) {
        return db.prepare(`
            SELECT * FROM room_types
            WHERE id = ? AND hotel_id = ?
        `).get(roomTypeId, hotelId);
    }

    getPromotion(hotelId, promotionName) {
        return db.prepare(`
            SELECT * FROM promotions
            WHERE hotel_id = ?
            AND LOWER(name) = LOWER(?)
        `).get(hotelId, promotionName);
    }

    getNightlyRate(roomTypeId, date) {
        return db.prepare(`
            SELECT price FROM nightly_rates
            WHERE room_type_id = ? AND rate_date = ?
        `).get(roomTypeId, date);
    }

    getAvailableRooms(roomTypeId, date) {
        const offered = db.prepare(`
            SELECT COALESCE(SUM(rooms_count), 0) AS total
            FROM rooms_offered
            WHERE room_type_id = ? AND offer_date = ?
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

    createBooking(booking, stayDates, pricing) {
        const transaction = db.transaction(() => {
            // Recheck inventory inside the transaction.
            for (const date of stayDates) {
                const available = this.getAvailableRooms(
                    booking.room_type_id,
                    date
                );

                if (available < booking.rooms) {
                    throw new Error(
                        `Only ${available} rooms are available on ${date}.`
                    );
                }
            }

            const result = db.prepare(`
                INSERT INTO bookings (
                    hotel_id,
                    room_type_id,
                    booking_reference,
                    check_in,
                    check_out,
                    rooms,
                    guests,
                    guest_name,
                    guest_email,
                    status
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')
            `).run(
                booking.hotel_id,
                booking.room_type_id,
                booking.booking_reference,
                booking.check_in,
                booking.check_out,
                booking.rooms,
                booking.guests,
                booking.guest_name,
                booking.guest_email
            );

            const bookingId = Number(result.lastInsertRowid);

            const insertNight = db.prepare(`
                INSERT INTO booking_nights (
                    booking_id,
                    room_type_id,
                    stay_date,
                    rooms_booked
                )
                VALUES (?, ?, ?, ?)
            `);

            for (const date of stayDates) {
                insertNight.run(
                    bookingId,
                    booking.room_type_id,
                    date,
                    booking.rooms
                );
            }

            db.prepare(`
                INSERT INTO booking_pricing (
                    booking_id,
                    subtotal,
                    discount,
                    total_amount,
                    promotion_id,
                    promotion_name
                )
                VALUES (?, ?, ?, ?, ?, ?)
            `).run(
                bookingId,
                pricing.subtotal,
                pricing.discount,
                pricing.totalAmount,
                pricing.promotionId,
                pricing.promotionName
            );

            return bookingId;
        });

        return transaction();
    }

    getBookingByReference(reference) {
        return db.prepare(`
            SELECT
                b.*,
                h.name AS hotel_name,
                rt.name AS room_type_name,
                rt.description AS room_description,
                bp.subtotal,
                bp.discount,
                bp.total_amount,
                bp.promotion_name
            FROM bookings b
            JOIN hotels h ON h.id = b.hotel_id
            JOIN room_types rt ON rt.id = b.room_type_id
            LEFT JOIN booking_pricing bp ON bp.booking_id = b.id
            WHERE b.booking_reference = ?
        `).get(reference);
    }

    getBookingNights(bookingId) {
        return db.prepare(`
            SELECT stay_date, rooms_booked
            FROM booking_nights
            WHERE booking_id = ?
            ORDER BY stay_date
        `).all(bookingId);
    }
}

module.exports = new BookingRepository();
