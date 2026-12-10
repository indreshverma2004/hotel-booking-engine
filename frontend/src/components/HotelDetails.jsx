
import { useEffect, useState } from "react";

import {
    getHotelRooms,
    searchHotelRooms
} from "../api/hotelApi";

function HotelDetails({ hotel, onBack }) {

    const [roomTypes, setRoomTypes] = useState([]);
    const [roomsLoading, setRoomsLoading] = useState(true);

    const [form, setForm] = useState({
        checkIn: "",
        checkOut: "",
        guests: 2,
        rooms: 1
    });

    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const today = new Date().toISOString().slice(0, 10);

    useEffect(() => {

        const loadRooms = async () => {

            try {
                setRoomsLoading(true);

                const data = await getHotelRooms(hotel.id);

                setRoomTypes(data.rooms || []);

            } catch (err) {
                setError(err.message);
            } finally {
                setRoomsLoading(false);
            }

        };

        loadRooms();

    }, [hotel.id]);

    const handleChange = (e) => {

        setForm(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));

    };

    const handleSearch = async (e) => {

        e.preventDefault();

        if (form.checkIn < today) {
            setError("Check-in cannot be in the past");
            return;
        }

        if (form.checkOut <= form.checkIn) {
            setError("Check-out must be after check-in");
            return;
        }

        if (Number(form.guests) < 1 || Number(form.rooms) < 1) {
            setError("Guests and rooms must be at least 1");
            return;
        }

        try {

            setLoading(true);
            setError("");
            setResults(null);

            const data = await searchHotelRooms(hotel.id, {
                ...form,
                guests: Number(form.guests),
                rooms: Number(form.rooms)
            });

            setResults(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }

    };

    return (

        <div className="hotel-details-page">

            <button onClick={onBack}>
                ← Back to Hotels
            </button>

            <section className="hotel-information">

                <h1>{hotel.name}</h1>

                <p>
                    Welcome to {hotel.name}.
                    Explore our rooms and find the perfect stay.
                </p>

            </section>

            <section className="room-types-section">

                <h2>Our Room Categories</h2>

                {roomsLoading ? (

                    <p>Loading room categories...</p>

                ) : roomTypes.length === 0 ? (

                    <p>No room categories configured.</p>

                ) : (

                    <div className="room-types-grid">

                        {roomTypes.map(room => (

                            <div className="room-type-card" key={room.id}>

                                <h3>{room.name}</h3>

                                <p>{room.description}</p>

                                <p>
                                    Maximum capacity:{" "}
                                    {room.max_guests_per_room} guests
                                </p>

                            </div>

                        ))}

                    </div>

                )}

            </section>

            <section className="room-search">

                <h2>Check Room Availability</h2>

                <form onSubmit={handleSearch}>

                    <div>
                        <label>Check-in Date</label>
                        <input
                            type="date"
                            name="checkIn"
                            min={today}
                            value={form.checkIn}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Check-out Date</label>
                        <input
                            type="date"
                            name="checkOut"
                            min={form.checkIn || today}
                            value={form.checkOut}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Guests</label>
                        <input
                            type="number"
                            name="guests"
                            min="1"
                            value={form.guests}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Rooms</label>
                        <input
                            type="number"
                            name="rooms"
                            min="1"
                            value={form.rooms}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? "Searching..." : "Search Available Rooms"}
                    </button>

                </form>

            </section>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {results && (

                <section className="available-rooms">

                    <h2>Available Rooms</h2>

                    <p>
                        {results.totalAvailableRoomTypes} room categories
                        found for your selected dates.
                    </p>

                    {results.rooms.length === 0 ? (

                        <p>
                            Sorry, no rooms are available for
                            your selected dates.
                        </p>

                    ) : (

                        results.rooms.map(room => (

                            <div className="room-card" key={room.roomTypeId}>

                                <div>
                                    <h3>{room.name}</h3>

                                    <p>{room.description}</p>

                                    <p>
                                        Capacity per room:{" "}
                                        {room.capacityPerRoom}
                                    </p>

                                    <p>
                                        Available inventory:{" "}
                                        {room.availableRooms}
                                    </p>

                                    <p>
                                        Requested rooms:{" "}
                                        {room.requestedRooms}
                                    </p>
                                </div>

                                <div className="room-price">

                                    <h3>
                                        ₹{room.totalPrice.toLocaleString("en-IN")}
                                    </h3>

                                    <p>
                                        Total for {room.nights} nights
                                    </p>

                                    <p>
                                        Per room / night: ₹
                                        {(room.totalPrice /
                                            room.requestedRooms /
                                            room.nights).toFixed(2)}
                                    </p>

                                </div>

                            </div>

                        ))

                    )}

                </section>

            )}

        </div>

    );

}

export default HotelDetails;