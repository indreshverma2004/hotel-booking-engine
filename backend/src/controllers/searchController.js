
const searchService = require("../services/searchService");

exports.searchHotels = async (req, res) => {
    try {
        const params = {
            checkIn: req.query.checkIn,
            checkOut: req.query.checkOut,
            guests: Number(req.query.guests),
            rooms: Number(req.query.rooms)
        };

        searchService.validateSearch(params);

        const result = await searchService.searchHotels(params);

        res.status(200).json({
            success: true,
            message: "Hotel search completed",
            data: result
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};