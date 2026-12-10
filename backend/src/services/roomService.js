
const roomRepository = require("../repositories/roomRepository");
const hotelRepository = require("../repositories/hotelRepository");

class RoomService {

    getRoomsByHotelId(hotelId) {

        const hotel = hotelRepository.getHotelById(hotelId);

        if (!hotel) {
            throw new Error("Hotel not found");
        }

        const rooms = roomRepository.getRoomsByHotelId(hotelId);

        return {
            hotelId: hotel.id,
            hotelName: hotel.name,
            totalRoomTypes: rooms.length,
            rooms
        };
    }

}

module.exports = new RoomService();