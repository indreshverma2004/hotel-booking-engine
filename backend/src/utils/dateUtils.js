
function isValidTimeZone(timeZone) {
    try {
        new Intl.DateTimeFormat("en-US", {
            timeZone
        });

        return true;
    } catch {
        return false;
    }
}

function getHotelToday(timeZone, now = new Date()) {
    if (!isValidTimeZone(timeZone)) {
        throw new Error(`Invalid hotel timezone: ${timeZone}`);
    }

    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(now);

    const values = {};

    for (const part of parts) {
        if (part.type !== "literal") {
            values[part.type] = part.value;
        }
    }

    return `${values.year}-${values.month}-${values.day}`;
}

function addDaysToDate(dateString, days) {
    const [year, month, day] = dateString.split("-").map(Number);

    const date = new Date(
        Date.UTC(year, month - 1, day + days, 12)
    );

    return date.toISOString().slice(0, 10);
}

function getDateAfterDays(days, timeZone, now = new Date()) {
    const hotelToday = getHotelToday(timeZone, now);

    return addDaysToDate(hotelToday, days);
}

module.exports = {
    isValidTimeZone,
    getHotelToday,
    addDaysToDate,
    getDateAfterDays
};
