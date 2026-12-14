
function BookingConfirmation({ booking, onBack }) {
    if (!booking) {
        return null;
    }

    return (
        <div className="confirmation-page">
            <div className="confirmation-card">

                <div className="confirmation-success">
                    <div className="success-icon">✓</div>
                    <h1>Booking Confirmed!</h1>
                    <p>Your reservation has been successfully created.</p>
                </div>

                <div className="booking-reference">
                    <span>Booking Reference</span>
                    <h2>{booking.booking_reference}</h2>
                </div>

                <div className="confirmation-section">
                    <h3>Guest Details</h3>
                    <p><strong>Name:</strong> {booking.guest_name}</p>
                    <p><strong>Email:</strong> {booking.guest_email}</p>
                    <p><strong>Status:</strong> {booking.status}</p>
                </div>

                <div className="confirmation-section">
                    <h3>Stay Details</h3>
                    <p><strong>Hotel:</strong> {booking.hotel_name}</p>
                    <p><strong>Room:</strong> {booking.room_type_name}</p>
                    <p><strong>Check-in:</strong> {booking.check_in}</p>
                    <p><strong>Check-out:</strong> {booking.check_out}</p>
                    <p><strong>Rooms:</strong> {booking.rooms}</p>
                    <p><strong>Guests:</strong> {booking.guests}</p>
                </div>

                <div className="confirmation-section">
                    <h3>Price Breakdown</h3>

                    <p>
                        Subtotal:
                        <strong>
                            ₹{Number(booking.subtotal).toLocaleString("en-IN")}
                        </strong>
                    </p>

                    {Number(booking.discount) > 0 && (
                        <>
                            <p>
                                Promotion:
                                <strong>{booking.promotion_name}</strong>
                            </p>

                            <p>
                                Discount:
                                <strong>
                                    -₹{Number(booking.discount).toLocaleString("en-IN")}
                                </strong>
                            </p>
                        </>
                    )}

                    <div className="confirmation-total">
                        <span>Total Amount</span>
                        <strong>
                            ₹{Number(booking.total_amount).toLocaleString("en-IN")}
                        </strong>
                    </div>
                </div>

                <button onClick={onBack} className="primary-button">
                    Back to Hotels
                </button>

            </div>
        </div>
    );
}

export default BookingConfirmation;
