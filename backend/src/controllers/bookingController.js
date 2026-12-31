const { Op } = require('sequelize');
const {
  sequelize,
  Booking,
  Vehicle,
  User,
  CustomerProfile,
  BookingDocument,
  Payment,
  Receipt,
  Agreement,
  BookingStatusHistory,
  Notification,
  Offer,
} = require('../models');
const ApiError = require('../utils/apiError');
const { asyncHandler, generateBookingCode, parsePagination, buildMeta } = require('../utils/helpers');
const { calculateQuote } = require('../services/pricingService');
const { checkVehicleAvailability } = require('../services/availabilityService');

// POST /api/bookings
const createBooking = asyncHandler(async (req, res) => {
  const {
    vehicleId,
    customerName,
    mobileNumber,
    whatsappNumber,
    email,
    pickupLocation,
    destination,
    journeyDate,
    pickupTime,
    returnDate,
    returnTime,
    rentalDays,
    additionalHelmets = 0,
    extraKm = 0,
    extraHours = 0,
    additionalRequirements,
    offerId,
    offerCode,
    hasOriginalLicence = true,
    isDriverBelow21 = false,
  } = req.body;

  const cleanPhone = String(mobileNumber).replace(/\D/g, '');
  const cleanWhatsapp = whatsappNumber ? String(whatsappNumber).replace(/\D/g, '') : cleanPhone;
  const effectiveJourneyDate = journeyDate || new Date().toISOString().slice(0, 10);

  let effectiveReturnDate = returnDate;
  if (!effectiveReturnDate) {
    const start = new Date(`${effectiveJourneyDate}T00:00:00Z`);
    const daysInt = rentalDays ? Math.max(1, Number(rentalDays)) : 1;
    if (daysInt > 1) start.setUTCDate(start.getUTCDate() + (daysInt - 1));
    effectiveReturnDate = start.toISOString().slice(0, 10);
  }

  const vehicle = await Vehicle.findByPk(vehicleId);
  if (!vehicle || !vehicle.isActive) throw new ApiError(404, 'Selected vehicle not found.');
  if (vehicle.availabilityStatus === 'Maintenance' || vehicle.availabilityStatus === 'Inactive') {
    throw new ApiError(400, `This vehicle is currently ${vehicle.availabilityStatus} and cannot be booked.`);
  }

  let bookingUser = req.user;
  if (!bookingUser || bookingUser.role === 'admin') {
    const [foundOrCreated] = await User.findOrCreate({
      where: { phone: cleanPhone },
      defaults: {
        fullName: customerName.trim(),
        countryCode: '+91',
        phone: cleanPhone,
        email: email || null,
        role: 'customer',
        isActive: true,
      },
    });
    await CustomerProfile.findOrCreate({
      where: { userId: foundOrCreated.id },
      defaults: { userId: foundOrCreated.id, city: 'Dindigul', state: 'Tamil Nadu' },
    });
    bookingUser = foundOrCreated;
  }

  const origLicenceBool = hasOriginalLicence !== false && hasOriginalLicence !== 'false';
  const below21Bool = isDriverBelow21 === true || isDriverBelow21 === 'true';

  const quote = await calculateQuote({
    vehicleId: vehicle.id,
    journeyDate: effectiveJourneyDate,
    returnDate: effectiveReturnDate,
    rentalDays: rentalDays ? Number(rentalDays) : null,
    additionalHelmets: Number(additionalHelmets) || 0,
    extraKm: Number(extraKm) || 0,
    extraHours: Number(extraHours) || 0,
    offerId: offerId || null,
    offerCode: offerCode || null,
    hasOriginalLicence: origLicenceBool,
    isDriverBelow21: below21Bool,
  });

  const result = await sequelize.transaction(async (t) => {
    const avail = await checkVehicleAvailability(vehicle.id, effectiveJourneyDate, effectiveReturnDate, { transaction: t });
    if (!avail.available) {
      throw new ApiError(
        409,
        `This vehicle is already booked from ${avail.conflictingBooking.journeyDate} to ${avail.conflictingBooking.returnDate}.`
      );
    }

    const booking = await Booking.create(
      {
        bookingCode: generateBookingCode(),
        userId: bookingUser.id,
        vehicleId: vehicle.id,
        offerId: quote.appliedOffer?.id || null,
        customerName: customerName.trim(),
        mobileNumber: cleanPhone,
        whatsappNumber: cleanWhatsapp,
        email: email || bookingUser.email || null,
        pickupLocation: pickupLocation || 'Sempatti Bus Stand, Dindigul',
        destination: destination || 'As per itinerary',
        journeyDate: effectiveJourneyDate,
        pickupTime: pickupTime || '06:30 AM',
        returnDate: effectiveReturnDate,
        returnTime: returnTime || '07:30 PM',
        rentalDays: quote.rentalDays,
        pricingTypeUsed: quote.pricingTypeUsed,
        additionalHelmets: quote.additionalHelmets,
        extraKm: quote.extraKm,
        extraHours: quote.extraHours,
        hasOriginalLicence: origLicenceBool,
        isDriverBelow21: below21Bool,
        additionalRequirements: additionalRequirements || null,
        originalPrice: quote.originalPrice,
        discountAmount: quote.discountAmount,
        offerPrice: quote.offerPrice,
        helmetCharges: quote.helmetCharges,
        extraKmCharges: quote.extraKmCharges,
        extraHourCharges: quote.extraHourCharges,
        totalRentalPrice: quote.totalRentalPrice,
        advanceAmount: quote.advanceAmount,
        securityDeposit: quote.securityDeposit,
        additionalDeposit: quote.additionalDeposit,
        remainingBalance: quote.remainingBalance,
        pickupPayableAmount: quote.pickupPayableAmount,
        finalPayableAmount: quote.finalPayableAmount,
        amountPaid: 0,
        bookingStatus: 'Pending',
        paymentStatus: 'Payment Pending',
      },
      { transaction: t }
    );

    await BookingStatusHistory.create(
      {
        bookingId: booking.id,
        previousStatus: null,
        newStatus: 'Pending',
        changedBy: bookingUser.id,
        changedByRole: 'customer',
        changedByName: customerName.trim(),
        note: 'Booking submitted. Pay ₹1,000 advance via UPI QR and upload screenshot for verification.',
      },
      { transaction: t }
    );

    await Notification.create(
      {
        userId: bookingUser.id,
        bookingId: booking.id,
        title: `Booking Submitted: ${booking.bookingCode}`,
        message: `Your booking for ${vehicle.name} (${quote.rentalDays} Day(s)) is pending admin payment verification.`,
        type: 'booking',
      },
      { transaction: t }
    );

    const idFile = req.files?.identityDocument?.[0];
    if (idFile) {
      const docType = req.body.documentType === 'driving_licence_front' ? 'driving_licence_front' : 'aadhaar_card';
      await BookingDocument.create(
        {
          bookingId: booking.id,
          userId: bookingUser.id,
          documentType: docType,
          originalName: idFile.originalname,
          storedFilename: idFile.filename,
          mimeType: idFile.mimetype,
          fileSize: idFile.size,
          storagePath: idFile.path,
          verificationStatus: 'Pending',
        },
        { transaction: t }
      );
    }

    return booking;
  });

  const fullBooking = await Booking.findByPk(result.id, {
    include: [{ model: Vehicle, as: 'vehicle' }, { model: Offer, as: 'offer' }],
  });

  res.status(201).json({
    success: true,
    message: 'Booking request submitted! Please pay the ₹1,000 advance and upload your payment screenshot.',
    data: { booking: fullBooking, quote },
  });
});

// GET /api/bookings/my-bookings
const getMyBookings = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const { page, limit, offset } = parsePagination(req.query, 10, 50);

  const where = { userId: req.user.id };
  if (status && status !== 'All') where.bookingStatus = status;

  const { count, rows } = await Booking.findAndCountAll({
    where,
    include: [
      { model: Vehicle, as: 'vehicle' },
      { model: BookingDocument, as: 'documents' },
      { model: Payment, as: 'payments' },
      { model: Receipt, as: 'receipts' },
      { model: Agreement, as: 'agreement' },
      { model: BookingStatusHistory, as: 'statusHistory', separate: true, order: [['createdAt', 'DESC']] },
    ],
    order: [['createdAt', 'DESC']],
    distinct: true,
    limit,
    offset,
  });

  res.json({ success: true, data: rows, meta: buildMeta(count, page, limit) });
});

// GET /api/bookings/:id
const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findByPk(req.params.id, {
    include: [
      { model: Vehicle, as: 'vehicle' },
      { model: Offer, as: 'offer' },
      { model: User, as: 'customer', attributes: ['id', 'fullName', 'email', 'phone'] },
      { model: BookingDocument, as: 'documents' },
      { model: Payment, as: 'payments', separate: true, order: [['createdAt', 'DESC']] },
      { model: Receipt, as: 'receipts' },
      { model: Agreement, as: 'agreement' },
      { model: BookingStatusHistory, as: 'statusHistory', separate: true, order: [['createdAt', 'DESC']] },
    ],
  });

  if (!booking) throw new ApiError(404, 'Booking not found.');
  if (req.user.role !== 'admin' && booking.userId !== req.user.id) {
    throw new ApiError(403, 'Not authorized to view this booking.');
  }
  res.json({ success: true, data: booking });
});

// POST /api/bookings/:id/request-cancellation
const requestCancellation = asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({ where: { id: req.params.id, userId: req.user.id } });
  if (!booking) throw new ApiError(404, 'Booking not found.');
  if (['Completed', 'Cancelled', 'Rejected'].includes(booking.bookingStatus)) {
    throw new ApiError(400, `Cannot cancel a ${booking.bookingStatus} booking.`);
  }
  const prev = booking.bookingStatus;
  booking.bookingStatus = 'Cancelled';
  booking.cancellationReason = req.body.reason || 'Cancelled by customer.';
  await booking.save();

  await BookingStatusHistory.create({
    bookingId: booking.id,
    previousStatus: prev,
    newStatus: 'Cancelled',
    changedBy: req.user.id,
    changedByRole: 'customer',
    changedByName: req.user.fullName,
    note: `Cancelled by customer. Note: ₹${booking.advanceAmount} advance is non-refundable.`,
  });

  res.json({ success: true, message: 'Booking cancelled. Note: ₹1,000 advance is non-refundable.', data: booking });
});

// GET /api/admin/bookings
const adminListBookings = asyncHandler(async (req, res) => {
  const { search, status, paymentStatus } = req.query;
  const { page, limit, offset } = parsePagination(req.query, 15, 100);

  const where = {};
  if (status && status !== 'All') where.bookingStatus = status;
  if (paymentStatus && paymentStatus !== 'All') where.paymentStatus = paymentStatus;
  if (search) {
    where[Op.or] = [
      { bookingCode: { [Op.like]: `%${search}%` } },
      { customerName: { [Op.like]: `%${search}%` } },
      { mobileNumber: { [Op.like]: `%${search}%` } },
      { destination: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await Booking.findAndCountAll({
    where,
    include: [
      { model: Vehicle, as: 'vehicle' },
      { model: User, as: 'customer', attributes: ['id', 'fullName', 'email', 'phone'] },
      { model: BookingDocument, as: 'documents' },
      { model: Payment, as: 'payments' },
      { model: Receipt, as: 'receipts' },
      { model: Agreement, as: 'agreement' },
    ],
    distinct: true,
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });

  res.json({ success: true, data: rows, meta: buildMeta(count, page, limit) });
});

// PUT /api/admin/bookings/:id/status
const adminUpdateBookingStatus = asyncHandler(async (req, res) => {
  const { bookingStatus, adminNotes } = req.body;
  const booking = await Booking.findByPk(req.params.id, { include: [{ model: Vehicle, as: 'vehicle' }] });
  if (!booking) throw new ApiError(404, 'Booking not found.');

  const prev = booking.bookingStatus;
  booking.bookingStatus = bookingStatus;
  if (adminNotes !== undefined) booking.adminNotes = adminNotes;
  await booking.save();

  await BookingStatusHistory.create({
    bookingId: booking.id,
    previousStatus: prev,
    newStatus: bookingStatus,
    changedBy: req.user.id,
    changedByRole: 'admin',
    changedByName: req.user.fullName || 'Administrator',
    note: adminNotes || `Status updated from ${prev} to ${bookingStatus}.`,
  });

  await Notification.create({
    userId: booking.userId,
    bookingId: booking.id,
    title: `Booking ${bookingStatus}: ${booking.bookingCode}`,
    message: `Your booking for ${booking.vehicle?.name || 'Vehicle'} is now ${bookingStatus}.`,
    type: 'booking',
  });

  res.json({ success: true, message: `Booking status updated to ${bookingStatus}.`, data: booking });
});

// DELETE /api/admin/bookings/:id
const adminDeleteBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findByPk(req.params.id);
  if (!booking) throw new ApiError(404, 'Booking not found.');

  await sequelize.transaction(async (t) => {
    await Notification.destroy({ where: { bookingId: booking.id }, transaction: t });
    await Receipt.destroy({ where: { bookingId: booking.id }, transaction: t });
    await Agreement.destroy({ where: { bookingId: booking.id }, transaction: t });
    await Payment.destroy({ where: { bookingId: booking.id }, transaction: t });
    await BookingDocument.destroy({ where: { bookingId: booking.id }, transaction: t });
    await BookingStatusHistory.destroy({ where: { bookingId: booking.id }, transaction: t });
    await booking.destroy({ transaction: t });
  });

  res.json({ success: true, message: 'Booking deleted permanently.' });
});

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  requestCancellation,
  adminListBookings,
  adminUpdateBookingStatus,
  adminDeleteBooking,
};
