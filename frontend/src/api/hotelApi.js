
const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("Invalid server response.");
    }

    if (!response.ok) {
        throw new Error(result.message || "Request failed");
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

export const createBooking = (bookingData) =>
    request(`${API_URL}/api/bookings`, {
        method: "POST",
        body: JSON.stringify(bookingData)
    });

export const getBooking = (reference) =>
    request(
        `${API_URL}/api/bookings/${encodeURIComponent(reference)}`
    );

export const validatePromotion = (promotionData) =>
    request(`${API_URL}/api/bookings/validate-promo`, {
        method: "POST",
        body: JSON.stringify(promotionData)
    });
