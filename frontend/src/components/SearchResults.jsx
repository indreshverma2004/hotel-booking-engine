
function SearchResults({ results }) {

    if (!results) return null;

    if (results.totalHotels === 0) {
        return (
            <div className="no-results">
                <h3>No hotels available</h3>
                <p>
                    Try changing your dates, guest count
                    or number of rooms.
                </p>
            </div>
        );
    }

    return (
        <div className="results-container">

            <h2>
                {results.totalHotels} Hotels Found
            </h2>

            {results.hotels.map(hotel => (

                <div className="hotel-card" key={hotel.hotelId}>

                    <div className="hotel-details">
                        <h3>{hotel.hotelName}</h3>

                        <p>{hotel.location}</p>

                        <p>{hotel.description}</p>
                    </div>

                    <h4>Available Rooms</h4>

                    {hotel.roomTypes.map(room => (

                        <div
                            className="room-card"
                            key={room.roomTypeId}
                        >
                            <div>
                                <h4>{room.roomName}</h4>

                                <p>
                                    Capacity: {room.capacity} guests
                                </p>

                                <p>
                                    Rooms available for your stay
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
                                    ₹{room.pricePerNight.toFixed(2)}
                                    {" "}per room / night
                                </p>
                            </div>
                        </div>

                    ))}

                </div>

            ))}

        </div>
    );
}

export default SearchResults;