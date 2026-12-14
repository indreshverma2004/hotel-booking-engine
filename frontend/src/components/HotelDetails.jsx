
import { useEffect, useState } from "react";

import {
    getHotelRooms,
    searchHotelRooms,
    createBooking,
    validatePromotion
} from "../api/hotelApi";

function HotelDetails({ hotel, onBack, onBookingConfirmed }) {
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

    const [selectedRoom, setSelectedRoom] = useState(null);

    const [guest, setGuest] = useState({
        guestName: "",
        guestEmail: "",
        promotionName: ""
    });

    const [quote, setQuote] = useState(null);
    const [promoMessage, setPromoMessage] = useState("");
    const [promoLoading, setPromoLoading] = useState(false);
    const [bookingLoading, setBookingLoading] = useState(false);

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
            setError("Check-in cannot be in the past.");
            return;
        }

        if (form.checkOut <= form.checkIn) {
            setError("Check-out must be after check-in.");
            return;
        }

        if (Number(form.guests) < 1 || Number(form.rooms) < 1) {
            setError("Guests and rooms must be at least 1.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setResults(null);
            setSelectedRoom(null);
            setQuote(null);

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

    const selectRoom = (room) => {
        setSelectedRoom(room);
        setGuest({
            guestName: "",
            guestEmail: "",
            promotionName: ""
        });
        setQuote(null);
        setPromoMessage("");
        setError("");
    };

    const handleGuestChange = (e) => {
        setGuest(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));

        if (e.target.name === "promotionName") {
            setQuote(null);
            setPromoMessage("");
        }
    };

    const getBookingPayload = () => ({
        hotelId: Number(hotel.id),
        roomTypeId: Number(selectedRoom.roomTypeId),
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        guests: Number(form.guests),
        rooms: Number(form.rooms),
        guestName: guest.guestName.trim(),
        guestEmail: guest.guestEmail.trim(),
        promotionName: guest.promotionName.trim()
    });

    const handleValidatePromotion = async () => {
        if (!guest.promotionName.trim()) {
            setPromoMessage("Enter a promotion name first.");
            return;
        }

        try {
            setPromoLoading(true);
            setPromoMessage("");
            setQuote(null);

            const data = await validatePromotion(getBookingPayload());

            setQuote(data);
            setPromoMessage("Promotion applied successfully.");
        } catch (err) {
            setPromoMessage(err.message);
        } finally {
            setPromoLoading(false);
        }
    };

    const handleBooking = async (e) => {
        e.preventDefault();

        if (!selectedRoom) {
            return;
        }

        try {
            setBookingLoading(true);
            setError("");

            const booking = await createBooking(getBookingPayload());

            onBookingConfirmed(booking);
        } catch (err) {
            setError(err.message);
        } finally {
            setBookingLoading(false);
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
                                    Maximum capacity: {room.max_guests_per_room} guests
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

            {error && <div className="error-message">{error}</div>}

            {results && (
                <section className="available-rooms">
                    <h2>Available Rooms</h2>

                    <p>
                        {results.totalAvailableRoomTypes} room categories found.
                    </p>

                    {results.rooms.length === 0 ? (
                        <p>No rooms are available for your selected dates.</p>
                    ) : (
                        results.rooms.map(room => (
                            <div className="room-card" key={room.roomTypeId}>
                                <div>
                                    <h3>{room.name}</h3>
                                    <p>{room.description}</p>
                                    <p>Capacity per room: {room.capacityPerRoom}</p>
                                    <p>Available inventory: {room.availableRooms}</p>
                                    <p>Requested rooms: {room.requestedRooms}</p>
                                </div>

                                <div className="room-price">
                                    <h3>
                                        ₹{Number(room.totalPrice).toLocaleString("en-IN")}
                                    </h3>
                                    <p>Total for {room.nights} nights</p>

                                    <button
                                        type="button"
                                        onClick={() => selectRoom(room)}
                                    >
                                        Book Now
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </section>
            )}

            {selectedRoom && (
                <section className="booking-form-section">
                    <h2>Complete Your Booking</h2>

                    <div className="selected-room-summary">
                        <h3>{selectedRoom.name}</h3>
                        <p>{hotel.name}</p>
                        <p>
                            {form.checkIn} to {form.checkOut}
                        </p>
                        <p>
                            {form.guests} guests · {form.rooms} room(s)
                        </p>
                        <strong>
                            ₹{Number(selectedRoom.totalPrice).toLocaleString("en-IN")}
                        </strong>
                    </div>

                    <form onSubmit={handleBooking}>
                        <div>
                            <label>Guest Name</label>
                            <input
                                type="text"
                                name="guestName"
                                value={guest.guestName}
                                onChange={handleGuestChange}
                                maxLength="100"
                                required
                            />
                        </div>

                        <div>
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="guestEmail"
                                value={guest.guestEmail}
                                onChange={handleGuestChange}
                                maxLength="150"
                                required
                            />
                        </div>

                        <div>
                            <label>Promotion Name (Optional)</label>
                            <input
                                type="text"
                                name="promotionName"
                                value={guest.promotionName}
                                onChange={handleGuestChange}
                                placeholder="Enter promotion name"
                            />

                            <button
                                type="button"
                                onClick={handleValidatePromotion}
                                disabled={promoLoading}
                            >
                                {promoLoading ? "Validating..." : "Apply Promotion"}
                            </button>

                            {promoMessage && (
                                <p className="promo-message">{promoMessage}</p>
                            )}
                        </div>

                        {quote && (
                            <div className="price-breakdown">
                                <p>
                                    Subtotal: ₹{quote.subtotal.toLocaleString("en-IN")}
                                </p>
                                <p>
                                    Discount: ₹{quote.discount.toLocaleString("en-IN")}
                                </p>
                                <h3>
                                    Total: ₹{quote.totalAmount.toLocaleString("en-IN")}
                                </h3>
                            </div>
                        )}

                        <button type="submit" disabled={bookingLoading}>
                            {bookingLoading
                                ? "Confirming Booking..."
                                : "Confirm Booking"}
                        </button>

                        <button
                            type="button"
                            onClick={() => setSelectedRoom(null)}
                            className="secondary-button"
                        >
                            Cancel
                        </button>
                    </form>
                </section>
            )}

        </div>
    );
}

export default HotelDetails;
