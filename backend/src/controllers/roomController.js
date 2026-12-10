
const roomService = require("../services/roomService");

exports.getRoomsByHotelId = (req, res) => {

    try {

        const hotelId = Number(req.params.hotelId);

        if (!Number.isInteger(hotelId) || hotelId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid hotel ID"
            });
        }

        const result = roomService.getRoomsByHotelId(hotelId);

        return res.status(200).json({
            success: true,
            message: "Room types retrieved successfully",
            data: result
        });

    } catch (error) {

        return res.status(404).json({
            success: false,
            message: error.message
        });

    }

};