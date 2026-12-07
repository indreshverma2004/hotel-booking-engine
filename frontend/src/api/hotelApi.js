
const API_BASE_URL = "http://localhost:5000/api";

export async function fetchHotels() {
    const response = await fetch(`${API_BASE_URL}/hotels`);

    if (!response.ok) {
        throw new Error("Failed to fetch hotels");
    }

    const result = await response.json();

    return result.data;
}

export async function fetchHotelById(id) {
    const response = await fetch(`${API_BASE_URL}/hotels/${id}`);

    if (!response.ok) {
        throw new Error("Failed to fetch hotel details");
    }

    const result = await response.json();

    return result.data;
}