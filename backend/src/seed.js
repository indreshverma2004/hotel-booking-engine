
const db = require("./config/database");
const initializeDatabase = require("./config/initializeDatabase");
const seedData = require("../data/hotels.json");

const { getDateAfterDays, isValidTimeZone } = require("./utils/dateUtils");

function seedDatabase() {
    initializeDatabase();

    const insertHotel = db.prepare(`
        INSERT INTO hotels (name, slug, logo_url, timezone)
        VALUES (?, ?, ?, ?)
    `);

    const insertSettings = db.prepare(`
        INSERT INTO hotel_settings
        (hotel_id, max_stay_nights, max_rooms_per_booking)
        VALUES (?, ?, ?)
    `);

    const insertRoomType = db.prepare(`
        INSERT INTO room_types
        (hotel_id, name, description, max_guests_per_room)
        VALUES (?, ?, ?, ?)
    `);

    const insertRate = db.prepare(`
        INSERT INTO nightly_rates
        (room_type_id, rate_date, price)
        VALUES (?, ?, ?)
    `);

    const insertRoomsOffered = db.prepare(`
        INSERT INTO rooms_offered
        (room_type_id, offer_date, rooms_count)
        VALUES (?, ?, ?)
    `);

    const insertPromotion = db.prepare(`
        INSERT INTO promotions
        (hotel_id, name, percentage_off, required_days)
        VALUES (?, ?, ?, ?)
    `);

    const seedTransaction = db.transaction(() => {
        // WARNING: Running this seed resets existing development bookings.
        db.prepare("DELETE FROM booking_nights").run();
        db.prepare("DELETE FROM bookings").run();
        db.prepare("DELETE FROM promotions").run();
        db.prepare("DELETE FROM nightly_rates").run();
        db.prepare("DELETE FROM rooms_offered").run();
        db.prepare("DELETE FROM room_types").run();
        db.prepare("DELETE FROM hotel_settings").run();
        db.prepare("DELETE FROM hotels").run();

        for (const hotel of seedData.hotels) {
            const timezone = hotel.timezone || "Asia/Kolkata";

            if (!isValidTimeZone(timezone)) {
                throw new Error(
                    `Invalid timezone "${timezone}" for hotel "${hotel.name}"`
                );
            }

            const hotelResult = insertHotel.run(
                hotel.name,
                hotel.slug,
                hotel.logoUrl,
                timezone
            );

            const hotelId = Number(hotelResult.lastInsertRowid);

            insertSettings.run(
                hotelId,
                hotel.settings.maxStayNights,
                hotel.settings.maxRoomsPerBooking
            );

            for (const room of hotel.roomTypes) {
                const roomResult = insertRoomType.run(
                    hotelId,
                    room.name,
                    room.description,
                    room.maxGuestsPerRoom
                );

                const roomTypeId = Number(roomResult.lastInsertRowid);

                for (let day = 0; day < 60; day++) {
                    const date = getDateAfterDays(day, timezone);

                    insertRate.run(
                        roomTypeId,
                        date,
                        room.nightlyRate
                    );

                    insertRoomsOffered.run(
                        roomTypeId,
                        date,
                        room.roomsOffered
                    );
                }
            }

            for (const promotion of hotel.promotions) {
                insertPromotion.run(
                    hotelId,
                    promotion.name,
                    promotion.percentageOff,
                    JSON.stringify(promotion.requiredDays)
                );
            }
        }
    });

    seedTransaction();

    console.log("Seed data inserted successfully");
    console.log(`Hotels inserted: ${seedData.hotels.length}`);
}

try {
    seedDatabase();
} catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
} finally {
    db.close();
}
