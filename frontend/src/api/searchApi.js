
const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000";

export const searchHotels = async (searchParams) => {
    const query = new URLSearchParams(searchParams);

    const response = await fetch(
        `${API_URL}/api/search?${query.toString()}`
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Hotel search failed");
    }

    return result.data;
};