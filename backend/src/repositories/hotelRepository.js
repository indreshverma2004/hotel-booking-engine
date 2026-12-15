
const db = require("../config/database");

function getAllHotels() {
    return db.prepare(`
        SELECT
            h.id,
            h.name,
            h.slug,
            h.logo_url,
            h.timezone,
            hs.max_stay_nights,
            hs.max_rooms_per_booking
        FROM hotels h
        JOIN hotel_settings hs ON hs.hotel_id = h.id
        ORDER BY h.id
    `).all();
}

function getHotelById(hotelId) {
    const hotel = db.prepare(`
        SELECT
            h.id,
            h.name,
            h.slug,
            h.logo_url,
            h.timezone,
            hs.max_stay_nights,
            hs.max_rooms_per_booking
        FROM hotels h
        JOIN hotel_settings hs ON hs.hotel_id = h.id
        WHERE h.id = ?
    `).get(hotelId);

    if (!hotel) {
        return null;
    }

    const roomTypes = db.prepare(`
        SELECT
            id,
            name,
            description,
            max_guests_per_room
        FROM room_types
        WHERE hotel_id = ?
        ORDER BY id
    `).all(hotelId);

    const promotions = db.prepare(`
        SELECT
            id,
            name,
            percentage_off,
            required_days
        FROM promotions
        WHERE hotel_id = ?
        ORDER BY id
    `).all(hotelId);

    return {
        ...hotel,
        roomTypes,
        promotions: promotions.map(promotion => ({
            ...promotion,
            required_days: JSON.parse(promotion.required_days)
        }))
    };
}

module.exports = {
    getAllHotels,
    getHotelById
};
