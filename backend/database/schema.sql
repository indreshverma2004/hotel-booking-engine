
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS hotels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    logo_url TEXT NOT NULL,
    timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata'
);

CREATE TABLE IF NOT EXISTS hotel_settings (
    hotel_id INTEGER PRIMARY KEY,
    max_stay_nights INTEGER NOT NULL,
    max_rooms_per_booking INTEGER NOT NULL,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS room_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hotel_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    max_guests_per_room INTEGER NOT NULL,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
    UNIQUE (hotel_id, name)
);

CREATE TABLE IF NOT EXISTS nightly_rates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_type_id INTEGER NOT NULL,
    rate_date TEXT NOT NULL,
    price REAL NOT NULL CHECK (price >= 0),
    FOREIGN KEY (room_type_id) REFERENCES room_types(id) ON DELETE CASCADE,
    UNIQUE (room_type_id, rate_date)
);

CREATE TABLE IF NOT EXISTS rooms_offered (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_type_id INTEGER NOT NULL,
    offer_date TEXT NOT NULL,
    rooms_count INTEGER NOT NULL CHECK (rooms_count >= 0),
    FOREIGN KEY (room_type_id) REFERENCES room_types(id) ON DELETE CASCADE,
    UNIQUE (room_type_id, offer_date)
);

CREATE TABLE IF NOT EXISTS promotions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hotel_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    percentage_off REAL NOT NULL CHECK (
        percentage_off >= 0 AND percentage_off <= 100
    ),
    required_days TEXT NOT NULL,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hotel_id INTEGER NOT NULL,
    room_type_id INTEGER NOT NULL,
    booking_reference TEXT NOT NULL UNIQUE,
    check_in TEXT NOT NULL,
    check_out TEXT NOT NULL,
    rooms INTEGER NOT NULL CHECK (rooms > 0),
    guests INTEGER NOT NULL CHECK (guests > 0),
    guest_name TEXT,
    guest_email TEXT,
    status TEXT NOT NULL DEFAULT 'confirmed',
    FOREIGN KEY (hotel_id) REFERENCES hotels(id),
    FOREIGN KEY (room_type_id) REFERENCES room_types(id),
    CHECK (check_out > check_in)
);

CREATE TABLE IF NOT EXISTS booking_nights (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id INTEGER NOT NULL,
    room_type_id INTEGER NOT NULL,
    stay_date TEXT NOT NULL,
    rooms_booked INTEGER NOT NULL CHECK (rooms_booked > 0),
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (room_type_id) REFERENCES room_types(id),
    UNIQUE (booking_id, stay_date)
);

CREATE INDEX IF NOT EXISTS idx_rates_room_date
ON nightly_rates(room_type_id, rate_date);

CREATE INDEX IF NOT EXISTS idx_offered_room_date
ON rooms_offered(room_type_id, offer_date);

CREATE INDEX IF NOT EXISTS idx_booking_nights_room_date
ON booking_nights(room_type_id, stay_date);




CREATE TABLE IF NOT EXISTS booking_pricing (
    booking_id INTEGER PRIMARY KEY,
    subtotal REAL NOT NULL CHECK (subtotal >= 0),
    discount REAL NOT NULL DEFAULT 0 CHECK (discount >= 0),
    total_amount REAL NOT NULL CHECK (total_amount >= 0),
    promotion_id INTEGER,
    promotion_name TEXT,
    FOREIGN KEY (booking_id)
        REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (promotion_id)
        REFERENCES promotions(id) ON DELETE SET NULL
);



-- Phase 4: Idempotency

CREATE TABLE IF NOT EXISTS idempotency_keys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    idempotency_key TEXT NOT NULL UNIQUE,
    request_hash TEXT NOT NULL,
    booking_id INTEGER NOT NULL UNIQUE,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (booking_id)
        REFERENCES bookings(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_idempotency_booking
ON idempotency_keys(booking_id);


-- Phase 4: Database-level inventory protection

CREATE TRIGGER IF NOT EXISTS prevent_room_overbooking
BEFORE INSERT ON booking_nights
FOR EACH ROW
BEGIN
    SELECT CASE
        WHEN
            COALESCE(
                (
                    SELECT SUM(rooms_count)
                    FROM rooms_offered
                    WHERE room_type_id = NEW.room_type_id
                    AND offer_date = NEW.stay_date
                ),
                0
            )
            <
            (
                COALESCE(
                    (
                        SELECT SUM(bn.rooms_booked)
                        FROM booking_nights bn
                        JOIN bookings b ON b.id = bn.booking_id
                        WHERE bn.room_type_id = NEW.room_type_id
                        AND bn.stay_date = NEW.stay_date
                        AND LOWER(b.status) != 'cancelled'
                    ),
                    0
                ) + NEW.rooms_booked
            )
        THEN RAISE(ABORT, 'ROOMS_UNAVAILABLE')
    END;
END;
