
const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    let result;

    try {
        result = await response.json();
    } catch (error) {
        throw new Error("Invalid response received from server.");
    }

    if (!response.ok) {
        const error = new Error(
            result.message || "Request failed."
        );

        error.status = response.status;

        throw error;
    }

    return result.data;
}

export const getHotels = () =>
    request(`${API_URL}/api/hotels`);

export const getHotelById = (id) =>
    request(`${API_URL}/api/hotels/${id}`);

export const getHotelRooms = (id) =>
    request(`${API_URL}/api/hotels/${id}/rooms`);

export const searchHotelRooms = (id, params) => {
    const query = new URLSearchParams(params);

    return request(
        `${API_URL}/api/hotels/${id}/availability?${query}`
    );
};

export const createBooking = (bookingData, idempotencyKey) => {
    return request(`${API_URL}/api/bookings`, {
        method: "POST",
        headers: {
            "Idempotency-Key": idempotencyKey
        },
        body: JSON.stringify(bookingData)
    });
};

export const getBooking = (reference) =>
    request(`${API_URL}/api/bookings/${reference}`);

export const validatePromotion = (data) => {
    return request(`${API_URL}/api/bookings/validate-promo`, {
        method: "POST",
        body: JSON.stringify(data)
    });
};
