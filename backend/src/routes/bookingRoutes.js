
const express = require("express");
const router = express.Router();

const bookingController = require("../controllers/bookingController");

router.post("/", (req, res) =>
    bookingController.createBooking(req, res)
);

router.get("/:reference", (req, res) =>
    bookingController.getBooking(req, res)
);

router.post("/validate-promo", (req, res) =>
    bookingController.validatePromotion(req, res)
);

module.exports = router;
