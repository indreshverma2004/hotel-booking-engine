
const crypto = require("crypto");

const API_URL = "http://localhost:5000/api/bookings";

const bookingRequests = Array.from({ length: 20 }, (_, index) => ({
    idempotencyKey: crypto.randomUUID(),

    bookingData: {
        hotelId: 2,
        roomTypeId: 6,
        checkIn: "2027-01-15",
        checkOut: "2027-01-16",
        rooms: 1,
        guests: 1,
        guestName: `Concurrency Test Guest ${index + 1}`,
        guestEmail: `concurrency${index + 1}@example.com`,
        promotionName: ""
    }
}));

async function sendBooking(request, index) {
    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Idempotency-Key": request.idempotencyKey
            },
            body: JSON.stringify(request.bookingData)
        });

        const body = await response.json();

        return {
            request: index + 1,
            status: response.status,
            success: response.status === 200 ||
                     response.status === 201,
            bookingReference: body.booking?.booking_reference ||
                              body.booking_reference ||
                              null,
            message: body.message || body.error || ""
        };
    } catch (error) {
        return {
            request: index + 1,
            status: "NETWORK_ERROR",
            success: false,
            message: error.message
        };
    }
}

async function runTest() {
    console.log("Sending 20 simultaneous booking requests...\n");

    const results = await Promise.all(
        bookingRequests.map((request, index) =>
            sendBooking(request, index)
        )
    );

    console.table(results);

    const successful = results.filter(r => r.success);
    const conflicts = results.filter(r => r.status === 409);
    const otherFailures = results.filter(
        r => !r.success && r.status !== 409
    );

    console.log("\n========== SUMMARY ==========");
    console.log("Total requests:", results.length);
    console.log("Successful:", successful.length);
    console.log("HTTP 409:", conflicts.length);
    console.log("Other failures:", otherFailures.length);

    console.log(
        "\nTEST RESULT:",
        successful.length === 1 &&
        conflicts.length === 19 &&
        otherFailures.length === 0
            ? "PASSED"
            : "FAILED"
    );
}

runTest();
