
const availabilityService =
    require("../services/availabilityService");

exports.searchRooms = async (req, res) => {
    try {
        const hotelId = Number(req.params.hotelId);

        if (!Number.isInteger(hotelId) || hotelId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid hotel ID"
            });
        }

        const params = {
            checkIn: req.query.checkIn,
            checkOut: req.query.checkOut,
            guests: Number(req.query.guests),
            rooms: Number(req.query.rooms)
        };

        const result = await availabilityService.searchRooms(
            hotelId,
            params
        );

        res.status(200).json({
            success: true,
            message: "Room availability retrieved successfully",
            data: result
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
