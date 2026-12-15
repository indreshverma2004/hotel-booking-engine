const crypto = require("crypto");
const bookingRepository = require("../repositories/bookingRepository");
const { getHotelToday } = require("../utils/dateUtils");

class BookingService {
    // ----------------------------------------
    // Utility: Create an error with HTTP status
    // ----------------------------------------
    createError(message, statusCode = 400) {
        const error = new Error(message);
        error.statusCode = statusCode;
        return error;
    }

    // ----------------------------------------
    // Utility: Validate and normalize dates
    // ----------------------------------------
    parseDate(date) {
        if (typeof date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            throw this.createError("Dates must be in YYYY-MM-DD format.");
        }

        const parsed = new Date(`${date}T00:00:00.000Z`);

        if (
            Number.isNaN(parsed.getTime()) ||
            parsed.toISOString().slice(0, 10) !== date
        ) {
            throw this.createError("Invalid date provided.");
        }

        return parsed;
    }

    // ----------------------------------------
    // Utility: Get dates between check-in/out
    // ----------------------------------------
    getStayDates(checkIn, checkOut) {
        const dates = [];
        const current = new Date(`${checkIn}T00:00:00.000Z`);
        const end = new Date(`${checkOut}T00:00:00.000Z`);

        while (current < end) {
            dates.push(current.toISOString().split("T")[0]);
            current.setUTCDate(current.getUTCDate() + 1);
        }

        return dates;
    }

    // ----------------------------------------
    // Utility: Validate booking dates
    // ----------------------------------------
    
validateDates(checkIn, checkOut, timeZone,now = new Date()) {
    const start = this.parseDate(checkIn);
    const end = this.parseDate(checkOut);

    if (start >= end) {
        throw this.createError(
            "Check-out date must be after check-in date."
        );
    }

    if (!timeZone) {
        throw this.createError(
            "Hotel timezone is not configured.",
            500
        );
    }

    let today;

    try {
        today = getHotelToday(timeZone,now);
    } catch (error) {
        throw this.createError(
            "Invalid hotel timezone configuration.",
            500
        );
    }

    if (checkIn < today) {
        throw this.createError(
            `Check-in date cannot be before the hotel's local date (${today}).`
        );
    }

    return this.getStayDates(checkIn, checkOut);
}


    // ----------------------------------------
    // Utility: Parse promotion weekdays
    // ----------------------------------------
    getPromotionRequiredDays(promotion) {
        if (!promotion || !promotion.required_days) {
            return [];
        }

        try {
            const days = JSON.parse(promotion.required_days);

            if (!Array.isArray(days)) {
                return [];
            }

            return days.map(day => String(day).toUpperCase());
        } catch (error) {
            return [];
        }
    }

    // ----------------------------------------
    // Utility: Get weekdays in a stay
    // ----------------------------------------
    getStayWeekdays(stayDates) {
        return stayDates.map(date => {
            const day = new Date(
                `${date}T00:00:00.000Z`
            ).getUTCDay();

            const weekdays = [
                "SUNDAY",
                "MONDAY",
                "TUESDAY",
                "WEDNESDAY",
                "THURSDAY",
                "FRIDAY",
                "SATURDAY"
            ];

            return weekdays[day];
        });
    }

    // ----------------------------------------
    // Utility: Create a stable request hash
    // ----------------------------------------
    createRequestHash(data) {
        const normalizedData = {
            hotelId: Number(data.hotelId),
            roomTypeId: Number(data.roomTypeId),
            checkIn: data.checkIn,
            checkOut: data.checkOut,
            rooms: Number(data.rooms),
            guests: Number(data.guests),
            guestName: data.guestName.trim(),
            guestEmail: data.guestEmail.trim().toLowerCase(),
            promotionName: data.promotionName
                ? data.promotionName.trim().toLowerCase()
                : null
        };

        return crypto
            .createHash("sha256")
            .update(JSON.stringify(normalizedData))
            .digest("hex");
    }

    // ----------------------------------------
    // Calculate booking price and promotion
    // ----------------------------------------
    calculateQuote(data) {
        const {
            hotelId,
            roomTypeId,
            checkIn,
            checkOut,
            rooms,
            guests,
            promotionName
        } = data;

        const hotel = bookingRepository.getHotel(hotelId);

        if (!hotel) {
            throw this.createError("Hotel not found.", 404);
        }

        const settings = bookingRepository.getHotelSettings(hotelId);

        if (!settings) {
            throw this.createError(
                "Hotel settings not found.",
                404
            );
        }

        const roomType = bookingRepository.getRoomType(
            roomTypeId,
            hotelId
        );

        if (!roomType) {
            throw this.createError(
                "Room type does not belong to this hotel.",
                404
            );
        }

        const stayDates = this.validateDates(checkIn, checkOut,hotel.timezone);

        if (
            stayDates.length > Number(settings.max_stay_nights)
        ) {
            throw this.createError(
                `Maximum stay allowed is ${settings.max_stay_nights} nights.`
            );
        }

        if (
            !Number.isInteger(rooms) ||
            rooms < 1 ||
            rooms > Number(settings.max_rooms_per_booking)
        ) {
            throw this.createError(
                `You can book between 1 and ${settings.max_rooms_per_booking} rooms.`
            );
        }

        if (!Number.isInteger(guests) || guests < 1) {
            throw this.createError(
                "At least one guest is required."
            );
        }

        const maximumGuests =
            Number(roomType.max_guests_per_room) * rooms;

        if (guests > maximumGuests) {
            throw this.createError(
                `Maximum capacity for ${rooms} room(s) is ${maximumGuests} guests.`
            );
        }

        // Check availability and calculate subtotal.
        let subtotal = 0;

        for (const date of stayDates) {
            const availableRooms =
                bookingRepository.getAvailableRooms(
                    roomTypeId,
                    date
                );

            if (availableRooms < rooms) {
                throw this.createError(
                    `Only ${availableRooms} room(s) are available on ${date}.`,
                    409
                );
            }

            const rate = bookingRepository.getNightlyRate(
                roomTypeId,
                date
            );

            if (!rate) {
                throw this.createError(
                    `Rate not available for ${date}.`
                );
            }

            subtotal += Number(rate.price) * rooms;
        }

        // Apply promotion if provided.
        let discount = 0;
        let promotionId = null;
        let appliedPromotionName = null;

        if (promotionName && promotionName.trim()) {
            const promotion = bookingRepository.getPromotion(
                hotelId,
                promotionName.trim()
            );

            if (!promotion) {
                throw this.createError(
                    "Invalid promotion code."
                );
            }

            const requiredDays =
                this.getPromotionRequiredDays(promotion);

            const stayWeekdays =
                this.getStayWeekdays(stayDates);

            const isEligible = requiredDays.length > 0 &&
                requiredDays.every(day =>
                    stayWeekdays.includes(day)
                );

            if (!isEligible) {
                throw this.createError(
                    "This promotion is not applicable for the selected dates."
                );
            }

            const percentageOff =
                Number(promotion.percentage_off);

            if (
                !Number.isFinite(percentageOff) ||
                percentageOff < 0 ||
                percentageOff > 100
            ) {
                throw this.createError(
                    "Invalid promotion configuration.",
                    500
                );
            }

            discount = (subtotal * percentageOff) / 100;
            promotionId = promotion.id;
            appliedPromotionName = promotion.name;
        }

        const totalAmount = Math.max(0, subtotal - discount);

        return {
            hotel,
            roomType,
            stayDates,
            nights: stayDates.length,
            subtotal,
            discount,
            totalAmount,
            promotionId,
            promotionName: appliedPromotionName
        };
    }

    // ----------------------------------------
    // Validate promotion / calculate quote API
    // ----------------------------------------
    validatePromotion(data) {
        const normalizedData = this.normalizeBookingData(data);

        const quote = this.calculateQuote(normalizedData);

        return {
            subtotal: quote.subtotal,
            discount: quote.discount,
            totalAmount: quote.totalAmount,
            promotionId: quote.promotionId,
            promotionName: quote.promotionName,
            nights: quote.nights
        };
    }

    // ----------------------------------------
    // Normalize and validate booking input
    // ----------------------------------------
    normalizeBookingData(data) {
        if (!data || typeof data !== "object") {
            throw this.createError("Booking details are required.");
        }

        const normalized = {
            hotelId: Number(data.hotelId),
            roomTypeId: Number(data.roomTypeId),
            checkIn: data.checkIn,
            checkOut: data.checkOut,
            rooms: Number(data.rooms),
            guests: Number(data.guests),
            guestName: typeof data.guestName === "string"
                ? data.guestName.trim()
                : "",
            guestEmail: typeof data.guestEmail === "string"
                ? data.guestEmail.trim().toLowerCase()
                : "",
            promotionName: typeof data.promotionName === "string"
                ? data.promotionName.trim()
                : ""
        };

        if (
            !Number.isInteger(normalized.hotelId) ||
            normalized.hotelId < 1 ||
            !Number.isInteger(normalized.roomTypeId) ||
            normalized.roomTypeId < 1
        ) {
            throw this.createError(
                "Valid hotel and room type are required."
            );
        }

        if (!normalized.guestName) {
            throw this.createError("Guest name is required.");
        }

        if (normalized.guestName.length > 150) {
            throw this.createError("Guest name is too long.");
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            !normalized.guestEmail ||
            !emailRegex.test(normalized.guestEmail) ||
            normalized.guestEmail.length > 254
        ) {
            throw this.createError("Valid guest email is required.");
        }

        return normalized;
    }

    // ----------------------------------------
    // Retrieve existing idempotent booking
    // ----------------------------------------
    getExistingIdempotentBooking(key, requestHash) {
        const existing =
            bookingRepository.getIdempotencyRecord(key);

        if (!existing) {
            return null;
        }

        if (existing.request_hash !== requestHash) {
            throw this.createError(
                "This Idempotency-Key has already been used with a different booking request.",
                409
            );
        }

        const booking = bookingRepository.getBookingById(
            existing.booking_id
        );

        if (!booking) {
            throw this.createError(
                "Original booking could not be found.",
                500
            );
        }

        const nights = bookingRepository.getBookingNights(
            existing.booking_id
        );

        return {
            ...booking,
            nights,
            replayed: true
        };
    }

    // ----------------------------------------
    // Create booking with idempotency
    // ----------------------------------------
    createBooking(data, idempotencyKey) {
        if (
            typeof idempotencyKey !== "string" ||
            idempotencyKey.length < 16 ||
            idempotencyKey.length > 200
        ) {
            throw this.createError(
                "A valid Idempotency-Key header is required."
            );
        }

        const normalizedData =
            this.normalizeBookingData(data);

        const requestHash =
            this.createRequestHash(normalizedData);

        // Check retries before recalculating availability.
        const existingBooking =
            this.getExistingIdempotentBooking(
                idempotencyKey,
                requestHash
            );

        if (existingBooking) {
            return existingBooking;
        }

        // Calculate and validate the quote.
        const quote = this.calculateQuote(normalizedData);

        // Generate a unique booking reference.
        const bookingReference =
            `HTL-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;

        const booking = {
            hotel_id: normalizedData.hotelId,
            room_type_id: normalizedData.roomTypeId,
            booking_reference: bookingReference,
            check_in: normalizedData.checkIn,
            check_out: normalizedData.checkOut,
            rooms: normalizedData.rooms,
            guests: normalizedData.guests,
            guest_name: normalizedData.guestName,
            guest_email: normalizedData.guestEmail,
            status: "confirmed"
        };

        const pricing = {
    subtotal: quote.subtotal,
    discount: quote.discount,
    totalAmount: quote.totalAmount,
    promotionId: quote.promotionId,
    promotionName: quote.promotionName
};

        const idempotency = {
            key: idempotencyKey,
            requestHash
        };

        // Repository performs the final inventory check and
        // inserts the booking, nights, pricing and key atomically.
        const result = bookingRepository.createBooking(
            booking,
            quote.stayDates,
            pricing,
            idempotency
        );

        const savedBooking =
            bookingRepository.getBookingById(result.bookingId);

        if (!savedBooking) {
            throw this.createError(
                "Booking was created but could not be retrieved.",
                500
            );
        }

        const nights = bookingRepository.getBookingNights(
            result.bookingId
        );

        return {
            ...savedBooking,
            nights,
            replayed: result.replayed
        };
    }

    // ----------------------------------------
    // Get booking by reference
    // ----------------------------------------
    getBooking(reference) {
        if (
            typeof reference !== "string" ||
            !reference.trim()
        ) {
            throw this.createError(
                "Booking reference is required."
            );
        }

        const booking =
            bookingRepository.getBookingByReference(
                reference.trim()
            );

        if (!booking) {
            throw this.createError(
                "Booking not found.",
                404
            );
        }

        const nights = bookingRepository.getBookingNights(
            booking.id
        );

        return {
            ...booking,
            nights
        };
    }
}

module.exports = new BookingService();
