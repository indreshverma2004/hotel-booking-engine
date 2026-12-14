
const crypto = require("crypto");
const bookingRepository = require("../repositories/bookingRepository");

function createError(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function isValidDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

function getStayDates(checkIn, checkOut) {
    const dates = [];
    const current = new Date(`${checkIn}T00:00:00.000Z`);
    const end = new Date(`${checkOut}T00:00:00.000Z`);

    while (current < end) {
        dates.push(current.toISOString().slice(0, 10));
        current.setUTCDate(current.getUTCDate() + 1);
    }

    return dates;
}


function getPromotionRequiredDays(promotion) {
    try {
        const parsed = JSON.parse(promotion.required_days);

        if (!Array.isArray(parsed)) {
            throw new Error();
        }

        return parsed.map(day =>
            String(day).trim().toUpperCase()
        );
    } catch {
        throw createError(
            `Promotion "${promotion.name}" has invalid configuration.`,
            500
        );
    }
}


function calculateQuote(data) {
    const {
        hotelId,
        roomTypeId,
        checkIn,
        checkOut,
        guests,
        rooms,
        promotionName
    } = data;

    if (!Number.isInteger(hotelId) || hotelId < 1) {
        throw createError("Invalid hotel.");
    }

    if (!Number.isInteger(roomTypeId) || roomTypeId < 1) {
        throw createError("Invalid room category.");
    }

    if (!isValidDate(checkIn) || !isValidDate(checkOut)) {
        throw createError("Please provide valid dates.");
    }

    if (checkOut <= checkIn) {
        throw createError("Check-out must be after check-in.");
    }

    if (!Number.isInteger(guests) || guests < 1) {
        throw createError("Guests must be at least 1.");
    }

    if (!Number.isInteger(rooms) || rooms < 1) {
        throw createError("Rooms must be at least 1.");
    }

    const today = new Date().toISOString().slice(0, 10);

    if (checkIn < today) {
        throw createError("Check-in cannot be in the past.");
    }

    const hotel = bookingRepository.getHotel(hotelId);

    if (!hotel) {
        throw createError("Hotel not found.", 404);
    }

    const settings = bookingRepository.getHotelSettings(hotelId);

    if (!settings) {
        throw createError("Hotel settings not found.", 500);
    }

    const roomType = bookingRepository.getRoomType(
        roomTypeId,
        hotelId
    );

    if (!roomType) {
        throw createError("Room category does not belong to this hotel.");
    }

    const stayDates = getStayDates(checkIn, checkOut);
    const nights = stayDates.length;

    if (nights > settings.max_stay_nights) {
        throw createError(
            `Maximum allowed stay is ${settings.max_stay_nights} nights.`
        );
    }

    if (rooms > settings.max_rooms_per_booking) {
        throw createError(
            `Maximum allowed rooms per booking is ${settings.max_rooms_per_booking}.`
        );
    }

    if (guests > roomType.max_guests_per_room * rooms) {
        throw createError(
            `This room category supports up to ${
                roomType.max_guests_per_room * rooms
            } guests for ${rooms} room(s).`
        );
    }

    let subtotal = 0;

    for (const date of stayDates) {
        const available = bookingRepository.getAvailableRooms(
            roomTypeId,
            date
        );

        if (available < rooms) {
            throw createError(
                `Only ${available} room(s) are available on ${date}.`
            );
        }

        const rate = bookingRepository.getNightlyRate(
            roomTypeId,
            date
        );

        if (!rate) {
            throw createError(`Price is not configured for ${date}.`);
        }

        subtotal += Number(rate.price) * rooms;
    }

    
let promotion = null;
let discount = 0;

if (promotionName && promotionName.trim()) {
    promotion = bookingRepository.getPromotion(
        hotelId,
        promotionName.trim()
    );

    if (!promotion) {
        throw createError("Invalid promotion for this hotel.");
    }

    const requiredDays = getPromotionRequiredDays(promotion);

    // Get weekdays included in the stay.
    const stayWeekdays = stayDates.map(date => {
        const day = new Date(
            `${date}T00:00:00.000Z`
        ).toLocaleDateString("en-US", {
            weekday: "long",
            timeZone: "UTC"
        }).toUpperCase();

        return day;
    });

    // Every required weekday must be included.
    const isEligible = requiredDays.every(day =>
        stayWeekdays.includes(day)
    );

    if (!isEligible) {
        throw createError(
            `This promotion requires these days: ${requiredDays.join(", ")}.`
        );
    }

    discount =
        subtotal * Number(promotion.percentage_off) / 100;
}


    // Round monetary values to two decimal places.
    subtotal = Number(subtotal.toFixed(2));
    discount = Number(discount.toFixed(2));

    const totalAmount = Number((subtotal - discount).toFixed(2));

    return {
        hotel,
        roomType,
        stayDates,
        nights,
        subtotal,
        discount,
        totalAmount,
        promotionId: promotion ? promotion.id : null,
        promotionName: promotion ? promotion.name : null,
        promotionPercentage: promotion
            ? Number(promotion.percentage_off)
            : 0
    };
}

class BookingService {
    validatePromotion(data) {
        const quote = calculateQuote(data);

        return {
            valid: true,
            promotionName: quote.promotionName,
            promotionPercentage: quote.promotionPercentage,
            subtotal: quote.subtotal,
            discount: quote.discount,
            totalAmount: quote.totalAmount
        };
    }

    createBooking(data) {
        const guestName = String(data.guestName || "").trim();
        const guestEmail = String(data.guestEmail || "").trim();

        if (!guestName || guestName.length > 100) {
            throw createError("Please provide a valid guest name.");
        }

        if (
            guestEmail.length > 150 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)
        ) {
            throw createError("Please provide a valid email address.");
        }

        const quote = calculateQuote({
            hotelId: Number(data.hotelId),
            roomTypeId: Number(data.roomTypeId),
            checkIn: data.checkIn,
            checkOut: data.checkOut,
            guests: Number(data.guests),
            rooms: Number(data.rooms),
            promotionName: data.promotionName
        });

        const reference = `HTL-${crypto.randomBytes(5)
            .toString("hex")
            .toUpperCase()}`;

        const bookingId = bookingRepository.createBooking(
            {
                hotel_id: Number(data.hotelId),
                room_type_id: Number(data.roomTypeId),
                booking_reference: reference,
                check_in: data.checkIn,
                check_out: data.checkOut,
                rooms: Number(data.rooms),
                guests: Number(data.guests),
                guest_name: guestName,
                guest_email: guestEmail
            },
            quote.stayDates,
            {
                subtotal: quote.subtotal,
                discount: quote.discount,
                totalAmount: quote.totalAmount,
                promotionId: quote.promotionId,
                promotionName: quote.promotionName
            }
        );

        return this.getBooking(reference);
    }

    getBooking(reference) {
        const booking = bookingRepository.getBookingByReference(reference);

        if (!booking) {
            throw createError("Booking not found.", 404);
        }

        return {
            ...booking,
            nights: bookingRepository.getBookingNights(booking.id)
        };
    }
}

module.exports = new BookingService();
