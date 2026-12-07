
const hotelRepository = require("../repositories/hotelRepository");

function getAllHotels() {
    return hotelRepository.getAllHotels();
}

function getHotelById(hotelId) {
    const hotel = hotelRepository.getHotelById(hotelId);

    return hotel;
}

module.exports = {
    getAllHotels,
    getHotelById
};
