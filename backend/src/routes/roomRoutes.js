
const express = require("express");
const router = express.Router();

const roomController = require("../controllers/roomController");

router.get("/:hotelId/rooms", roomController.getRoomsByHotelId);

module.exports = router;