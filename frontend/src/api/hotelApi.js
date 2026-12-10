
const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(url) {
    const response = await fetch(url);
    const result = await response.json();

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
