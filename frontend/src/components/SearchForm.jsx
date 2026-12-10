
import { useState } from "react";

function SearchForm({ onSearch, loading }) {

    const today = new Date().toISOString().split("T")[0];

    const [form, setForm] = useState({
        checkIn: "",
        checkOut: "",
        guests: 2,
        rooms: 1
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!form.checkIn || !form.checkOut) {
            alert("Please select both dates");
            return;
        }

        if (form.checkIn < today) {
            alert("Check-in cannot be in the past");
            return;
        }

        if (form.checkOut <= form.checkIn) {
            alert("Check-out must be after check-in");
            return;
        }

        onSearch({
            ...form,
            guests: Number(form.guests),
            rooms: Number(form.rooms)
        });
    };

    return (
        <form className="search-form" onSubmit={handleSubmit}>

            <div className="form-group">
                <label>Check-in</label>
                <input
                    type="date"
                    name="checkIn"
                    min={today}
                    value={form.checkIn}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className="form-group">
                <label>Check-out</label>
                <input
                    type="date"
                    name="checkOut"
                    min={form.checkIn || today}
                    value={form.checkOut}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className="form-group">
                <label>Guests</label>
                <input
                    type="number"
                    name="guests"
                    min="1"
                    max="20"
                    value={form.guests}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className="form-group">
                <label>Rooms</label>
                <input
                    type="number"
                    name="rooms"
                    min="1"
                    max="10"
                    value={form.rooms}
                    onChange={handleChange}
                    required
                />
            </div>

            <button type="submit" disabled={loading}>
                {loading ? "Searching..." : "Search Hotels"}
            </button>

        </form>
    );
}

export default SearchForm;