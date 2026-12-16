
const db = require("../config/database");

function addHotelTimezone() {
    const columns = db.prepare(`
        PRAGMA table_info(hotels)
    `).all();

    const timezoneExists = columns.some(
        column => column.name === "timezone"
    );

    if (timezoneExists) {
        console.log("Hotel timezone column already exists.");
        return;
    }

    db.exec(`
        ALTER TABLE hotels
        ADD COLUMN timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata'
    `);

    console.log("Hotel timezone column added successfully.");

    const hotels = db.prepare(`
        SELECT id, name, timezone
        FROM hotels
    `).all();

    console.table(hotels);
}

try {
    addHotelTimezone();
} catch (error) {
    console.error("Hotel timezone migration failed:", error);
    process.exitCode = 1;
} finally {
    db.close();
}
