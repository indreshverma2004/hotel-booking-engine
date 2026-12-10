
const express = require("express");
const router = express.Router();

const controller =
    require("../controllers/availabilityController");

router.get("/:hotelId/availability", controller.searchRooms);

module.exports = router;
