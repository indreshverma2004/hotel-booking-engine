
const crypto = require("crypto");
const db = require("./src/config/database");
const bookingRepository = require("./src/repositories/bookingRepository");

const bookingReference =
    `ROLLBACK-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;

const idempotencyKey = crypto.randomUUID();

const booking = {
    hotel_id: 2,
    room_type_id: 6,
    booking_reference: bookingReference,
    check_in: "2027-01-20",
    check_out: "2027-01-22",
    rooms: 1,
    guests: 1,
    guest_name: "Rollback Test Guest",
    guest_email: "rollback-test@example.com",
    status: "confirmed"
};

const pricing = {
    subtotal: 18000,
    discount: 0,
    totalAmount: 18000,
    promotionId: null,
    promotionName: null
};

const idempotency = {
    key: idempotencyKey,
    requestHash: crypto.randomBytes(32).toString("hex")
};

let rollbackError = null;

try {
    // A temporary trigger exists only on this database connection.
    // It deliberately fails on the second night's insertion.
    db.exec(`
        CREATE TEMP TRIGGER force_rollback_test
        BEFORE INSERT ON main.booking_nights
        WHEN NEW.stay_date = '2027-01-21'
        BEGIN
            SELECT RAISE(ABORT, 'FORCED_ROLLBACK_TEST');
        END;
    `);

    console.log("Temporary failure trigger created.");

    try {
        bookingRepository.createBooking(
            booking,
            ["2027-01-20", "2027-01-21"],
            pricing,
            idempotency
        );

        console.log("ERROR: Booking unexpectedly succeeded.");
    } catch (error) {
        rollbackError = error;
        console.log("Expected transaction failure:", error.message);
    }

} catch (error) {
    console.error("Test setup failed:", error.message);
} finally {
    // Remove the temporary trigger.
    db.exec("DROP TRIGGER IF EXISTS temp.force_rollback_test");
}

// Inspect the database after the transaction.
try {
    const bookingCount = db.prepare(`
        SELECT COUNT(*) AS count
        FROM bookings
        WHERE booking_reference = ?
    `).get(bookingReference).count;

    const nightCount = db.prepare(`
        SELECT COUNT(*) AS count
        FROM booking_nights bn
        JOIN bookings b ON b.id = bn.booking_id
        WHERE b.booking_reference = ?
    `).get(bookingReference).count;

    const pricingCount = db.prepare(`
        SELECT COUNT(*) AS count
        FROM booking_pricing bp
        JOIN bookings b ON b.id = bp.booking_id
        WHERE b.booking_reference = ?
    `).get(bookingReference).count;

    const idempotencyCount = db.prepare(`
        SELECT COUNT(*) AS count
        FROM idempotency_keys
        WHERE idempotency_key = ?
    `).get(idempotencyKey).count;

    console.log("\n========== ROLLBACK VERIFICATION ==========");
    console.log("Booking records:", bookingCount);
    console.log("Booking-night records:", nightCount);
    console.log("Pricing records:", pricingCount);
    console.log("Idempotency records:", idempotencyCount);

    const passed =
        rollbackError?.message.includes("FORCED_ROLLBACK_TEST") &&
        bookingCount === 0 &&
        nightCount === 0 &&
        pricingCount === 0 &&
        idempotencyCount === 0;

    console.log("\nTEST RESULT:", passed ? "PASSED" : "FAILED");

} catch (error) {
    console.error("Verification failed:", error);
} finally {
    db.close();
}
