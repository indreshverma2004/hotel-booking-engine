
import { useEffect, useState } from "react";
import { fetchHotels } from "./api/hotelApi";
import "./App.css";

function App() {
    const [hotels, setHotels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadHotels() {
            try {
                const data = await fetchHotels();
                setHotels(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        loadHotels();
    }, []);

    if (loading) {
        return <div className="status">Loading hotels...</div>;
    }

    if (error) {
        return <div className="status error">{error}</div>;
    }

    return (
        <div className="app">
            <header className="header">
                <div>
                    <p className="eyebrow">HOTEL BOOKING ENGINE</p>
                    <h1>Find your perfect stay</h1>
                    <p className="subtitle">
                        Explore our collection of hotels.
                    </p>
                </div>
            </header>

            <main className="container">
                <div className="section-heading">
                    <h2>Our Hotels</h2>
                    <span>{hotels.length} hotels available</span>
                </div>

                <div className="hotel-grid">
                    {hotels.map((hotel) => (
                        <article className="hotel-card" key={hotel.id}>
                            <div className="hotel-logo">
                                <img
                                    src={hotel.logo_url}
                                    alt={`${hotel.name} logo`}
                                />
                            </div>

                            <div className="hotel-content">
                                <h3>{hotel.name}</h3>

                                <p className="hotel-slug">
                                    {hotel.slug}
                                </p>

                                <div className="hotel-settings">
                                    <div>
                                        <span>Maximum stay</span>
                                        <strong>
                                            {hotel.max_stay_nights} nights
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Maximum rooms per booking</span>
                                        <strong>
                                            {hotel.max_rooms_per_booking}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>

                {hotels.length === 0 && (
                    <p className="status">
                        No hotels found. Please add seed data.
                    </p>
                )}
            </main>
        </div>
    );
}

export default App;