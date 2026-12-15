
const bookingService = require("../services/bookingService");

class BookingController {
    createBooking(req, res) {
        try {
            const idempotencyKey = req.get("Idempotency-Key");

            const booking = bookingService.createBooking(
                req.body,
                idempotencyKey
            );

            return res.status(booking.replayed ? 200 : 201).json({
                success: true,
                message: booking.replayed
                    ? "Booking already processed. Returning the original booking."
                    : "Booking created successfully.",
                data: booking
            });
        } catch (error) {
    console.error("========== BOOKING ERROR ==========");
    console.error(error);
    console.error("===================================");

    const statusCode = error.statusCode || (
        error.message === "ROOMS_UNAVAILABLE" ? 409 : 500
    );

    return res.status(statusCode).json({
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
