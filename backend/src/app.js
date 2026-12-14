
const express = require("express");
const cors = require("cors");

const hotelRoutes = require("./routes/hotelRoutes");
const searchRoutes = require("./routes/searchRoutes");
const availabilityRoutes =require("./routes/availabilityRoutes");
const roomRoutes = require("./routes/roomRoutes");
const bookingRoutes = require("./routes/bookingRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Hotel Booking Engine backend is running"
    });
});

app.use("/api/hotels", hotelRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/hotels", availabilityRoutes);
app.use("/api/hotels", roomRoutes);
app.use("/api/bookings", bookingRoutes);

module.exports = app;
