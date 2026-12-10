
const repository = require("../repositories/availabilityRepository");

class AvailabilityService {

    generateDates(checkIn, checkOut) {
        const dates = [];

        const current = new Date(checkIn + "T00:00:00Z");
        const end = new Date(checkOut + "T00:00:00Z");

        while (current < end) {
            dates.push(current.toISOString().slice(0, 10));
            current.setUTCDate(current.getUTCDate() + 1);
        }

        return dates;
    }

    validateDates(checkIn, checkOut) {

        const regex = /^\d{4}-\d{2}-\d{2}$/;

        if (!regex.test(checkIn) || !regex.test(checkOut)) {
            throw new Error("Dates must be in YYYY-MM-DD format");
        }

        const start = new Date(checkIn + "T00:00:00Z");
        const end = new Date(checkOut + "T00:00:00Z");

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            start.toISOString().slice(0, 10) !== checkIn ||
            end.toISOString().slice(0, 10) !== checkOut
        ) {
            throw new Error("Invalid calendar date");
        }

        if (end <= start) {
            throw new Error("Check-out must be after check-in");
        }
    }

    async searchRooms(hotelId, params) {

        const { checkIn, checkOut, guests, rooms } = params;

        this.validateDates(checkIn, checkOut);

        if (!Number.isInteger(guests) || guests < 1) {
            throw new Error("At least one guest is required");
        }

        if (!Number.isInteger(rooms) || rooms < 1) {
            throw new Error("At least one room is required");
        }

        const hotel = repository.getHotelById(hotelId);

        if (!hotel) {
            throw new Error("Hotel not found");
        }

        const settings = repository.getHotelSettings(hotelId);

        if (settings) {
            const nights = this.generateDates(checkIn, checkOut).length;

            if (nights > settings.max_stay_nights) {
                throw new Error("Maximum stay limit exceeded");
            }

            if (rooms > settings.max_rooms_per_booking) {
                throw new Error("Maximum rooms per booking exceeded");
            }
        }

        const dates = this.generateDates(checkIn, checkOut);

        const roomTypes = repository.getRoomTypes(hotelId);

        const availableRooms = [];

        for (const room of roomTypes) {

            if (room.max_guests_per_room * rooms < guests) {
                continue;
            }

            let isAvailable = true;
            let totalPrice = 0;
            let minimumAvailable = Infinity;
            const nightlyPrices = [];

            for (const date of dates) {

                const available = repository.getAvailability(
                    room.id,
                    date
                );

                if (available < rooms) {
                    isAvailable = false;
                    break;
                }

                const rate = repository.getRate(room.id, date);

                if (!rate) {
                    isAvailable = false;
                    break;
                }

                minimumAvailable = Math.min(
                    minimumAvailable,
                    available
                );

                totalPrice += rate.price * rooms;

                nightlyPrices.push({
                    date,
                    price: rate.price
                });
            }

            if (isAvailable) {
                availableRooms.push({
                    roomTypeId: room.id,
                    name: room.name,
                    description: room.description,
                    capacityPerRoom: room.max_guests_per_room,
                    requestedRooms: rooms,
                    availableRooms: minimumAvailable,
                    nights: dates.length,
                    nightlyPrices,
                    totalPrice
                });
            }
        }

        return {
            hotel,
            searchCriteria: {
                checkIn,
                checkOut,
                guests,
                rooms,
                nights: dates.length
            },
            totalAvailableRoomTypes: availableRooms.length,
            rooms: availableRooms
        };
    }
}

module.exports = new AvailabilityService();
