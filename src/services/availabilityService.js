const { Op } = require('sequelize');
const { Booking } = require('../models');

const BLOCKING_STATUSES = ['Approved', 'Confirmed', 'Payment Submitted'];

async function checkVehicleAvailability(vehicleId, journeyDate, returnDate, options = {}) {
  const { excludeBookingId = null, transaction = null } = options;

  const where = {
    vehicleId,
    bookingStatus: { [Op.in]: BLOCKING_STATUSES },
    journeyDate: { [Op.lte]: returnDate },
    returnDate: { [Op.gte]: journeyDate },
  };

  if (excludeBookingId) {
    where.id = { [Op.ne]: excludeBookingId };
  }

  const conflictingBooking = await Booking.findOne({
    where,
    attributes: ['id', 'bookingCode', 'journeyDate', 'returnDate', 'bookingStatus'],
    transaction,
  });

  return {
    available: !conflictingBooking,
    conflictingBooking: conflictingBooking || null,
  };
}

async function getBookedRangesForVehicle(vehicleId) {
  const today = new Date().toISOString().slice(0, 10);
  return Booking.findAll({
    where: {
      vehicleId,
      bookingStatus: { [Op.in]: BLOCKING_STATUSES },
      returnDate: { [Op.gte]: today },
    },
    attributes: ['journeyDate', 'returnDate', 'bookingStatus'],
    order: [['journeyDate', 'ASC']],
  });
}

module.exports = {
  BLOCKING_STATUSES,
  checkVehicleAvailability,
  getBookedRangesForVehicle,
};
