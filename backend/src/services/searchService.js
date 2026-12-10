
const searchRepository = require("../repositories/searchRepository");

class SearchService {

    async searchHotels(params) {
        const {
            checkIn,
            checkOut,
            guests,
            rooms
        } = params;

        const dates = this.getDates(checkIn, checkOut);

        const hotels = searchRepository.searchHotels();

        const results = [];

        for (const hotel of hotels) {

            const roomTypes =
                searchRepository.getRoomTypes(hotel.id);

            const availableRooms = [];

            for (const roomType of roomTypes) {

                // Check guest capacity
                if (roomType.max_guests < guests) {
                    continue;
                }

                let isAvailable = true;
                let totalPrice = 0;

                for (const date of dates) {

                    const available =
                        searchRepository.getRoomAvailability(
                            roomType.id,
                            date
                        );

                    if (available < rooms) {
                        isAvailable = false;
                        break;
                    }

                    const rate =
                        searchRepository.getNightlyRate(
                            roomType.id,
                            date
                        );

                    if (!rate) {
                        isAvailable = false;
                        break;
                    }

                    totalPrice += rate.rate * rooms;
                }

                if (isAvailable) {
                    availableRooms.push({
                        roomTypeId: roomType.id,
                        roomName: roomType.name,
                        capacity: roomType.max_guests,
                        available: true,
                        roomsRequested: rooms,
                        totalPrice,
                        pricePerNight: totalPrice / rooms / dates.length,
                        nights: dates.length
                    });
                }
            }

            if (availableRooms.length > 0) {
                results.push({
                    hotelId: hotel.id,
                    hotelName: hotel.name,
                    location: hotel.location,
                    description: hotel.description,
                    roomTypes: availableRooms
                });
            }
        }

        return {
            searchCriteria: {
                checkIn,
                checkOut,
                guests,
                rooms,
                nights: dates.length
            },
            totalHotels: results.length,
            hotels: results
        };
    }

    getDates(checkIn, checkOut) {
        const dates = [];

        let current = new Date(checkIn + "T00:00:00Z");
        const end = new Date(checkOut + "T00:00:00Z");

        while (current < end) {
            dates.push(current.toISOString().split("T")[0]);

            current.setUTCDate(current.getUTCDate() + 1);
        }

        return dates;
    }

    validateSearch(params) {
        const { checkIn, checkOut, guests, rooms } = params;

        if (!checkIn || !checkOut) {
            throw new Error("Check-in and check-out dates are required");
        }

        if (!Number.isInteger(guests) || guests < 1) {
            throw new Error("Guests must be at least 1");
        }

        if (!Number.isInteger(rooms) || rooms < 1) {
            throw new Error("Rooms must be at least 1");
        }

        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

        if (!dateRegex.test(checkIn) || !dateRegex.test(checkOut)) {
            throw new Error("Dates must use YYYY-MM-DD format");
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

        return true;
    }
}

module.exports = new SearchService();