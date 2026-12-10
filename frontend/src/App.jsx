
import { useEffect, useState } from "react";

import {
    getHotels,
    getHotelById
} from "./api/hotelApi";

import HotelDetails from "./components/HotelDetails";

import "./App.css";

function App() {

    const [hotels, setHotels] = useState([]);
    const [selectedHotel, setSelectedHotel] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadHotels();
    }, []);

    const loadHotels = async () => {
        try {
            setLoading(true);

            const data = await getHotels();
            setHotels(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const openHotel = async (hotelId) => {
        try {
            setLoading(true);
            setError("");

            const data = await getHotelById(hotelId);

            setSelectedHotel(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const goBack = () => {
        setSelectedHotel(null);
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="app">

            <header className="header">
                <h1>Hotel Booking Engine</h1>
                <p>Discover your perfect stay</p>
            </header>

            <main className="main-container">

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                {selectedHotel ? (

                    <HotelDetails
                        hotel={selectedHotel}
                        onBack={goBack}
                    />

                ) : (

                    <section className="hotel-listing">

                        <h2>Explore Our Hotels</h2>

                        <p className="section-description">
                            Choose a hotel to explore its rooms
                            and check availability.
                        </p>

                        <div className="hotel-grid">

                            {hotels.map(hotel => (

                                <div
                                    className="hotel-card"
                                    key={hotel.id}
                                >

                                    {hotel.logo_url && (
                                        <img
                                            src={hotel.logo_url}
                                            alt={hotel.name}
                                        />
                                    )}

                                    <div className="hotel-card-content">

                                        <h3>{hotel.name}</h3>

                                        <p>{hotel.slug}</p>

                                        <button
                                            onClick={() =>
                                                openHotel(hotel.id)
                                            }
                                        >
                                            View Hotel →
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                        {hotels.length === 0 && (
                            <p>No hotels available currently.</p>
                        )}

                    </section>

                )}

            </main>

        </div>
    );
}

export default App;
