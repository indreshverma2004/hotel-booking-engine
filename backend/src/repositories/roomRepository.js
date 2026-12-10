
const db = require("../config/database");

class RoomRepository {

    getRoomsByHotelId(hotelId) {
        return db.prepare(`
            SELECT
                id,
                hotel_id,
                name,
                description,
                max_guests_per_room
            FROM room_types
            WHERE hotel_id = ?
        `).all(hotelId);
    }

    getRoomById(roomId, hotelId) {
        return db.prepare(`
            SELECT *
            FROM room_types
            WHERE id = ? AND hotel_id = ?
        `).get(roomId, hotelId);
    }

}

module.exports = new RoomRepository();