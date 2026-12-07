
const hotelService = require("../services/hotelService");

function getAllHotels(req, res) {
    try {
        const hotels = hotelService.getAllHotels();

        return res.status(200).json({
            success: true,
            count: hotels.length,
            data: hotels
        });
    } catch (error) {
        console.error("Error fetching hotels:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch hotels"
        });
    }
}

function getHotelById(req, res) {
    try {
        const hotelId = Number(req.params.id);

        if (!Number.isInteger(hotelId) || hotelId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid hotel ID"
            });
        }

        const hotel = hotelService.getHotelById(hotelId);

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: "Hotel not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: hotel
        });
    } catch (error) {
        console.error("Error fetching hotel:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch hotel"
        });
    }
}

module.exports = {
    getAllHotels,
    getHotelById
};
