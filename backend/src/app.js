
const express = require("express");
const cors = require("cors");

const hotelRoutes = require("./routes/hotelRoutes");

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

module.exports = app;
