
const bookingService = require("../services/bookingService");

class BookingController {
    createBooking(req, res) {
        try {
            const booking = bookingService.createBooking(req.body);

            return res.status(201).json({
                success: true,
                message: "Booking confirmed successfully.",
                data: booking
            });
        } catch (error) {
            return res.status(error.statusCode || 500).json({
                success: false,
                message: error.message || "Unable to create booking."
            });
        }
    }

    getBooking(req, res) {
        try {
            const booking = bookingService.getBooking(
                req.params.reference
            );

            return res.status(200).json({
                success: true,
                data: booking
            });
        } catch (error) {
            return res.status(error.statusCode || 500).json({
                success: false,
                message: error.message || "Unable to retrieve booking."
            });
        }
    }

    validatePromotion(req, res) {
        try {
            const result = bookingService.validatePromotion(req.body);

            return res.status(200).json({
                success: true,
                data: result
            });
        } catch (error) {
            return res.status(error.statusCode || 500).json({
                success: false,
                message: error.message || "Unable to validate promotion."
            });
        }
    }
}

module.exports = new BookingController();
