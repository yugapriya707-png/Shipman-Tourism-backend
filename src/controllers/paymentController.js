const fs = require('fs');
const path = require('path');
const {
  Booking,
  Payment,
  Receipt,
  PaymentSetting,
  BookingStatusHistory,
  Notification,
  Vehicle,
} = require('../models');
const ApiError = require('../utils/apiError');
const { asyncHandler, generateReceiptNumber } = require('../utils/helpers');

// GET /api/payments/qr-code (Public)
const getQrCode = asyncHandler(async (_req, res) => {
  const [setting] = await PaymentSetting.findOrCreate({ where: { id: 1 }, defaults: {} });
  res.json({ success: true, data: setting });
});

// POST /api/admin/payments/qr-code (Admin only)
const adminUpdateQrCode = asyncHandler(async (req, res) => {
  const [setting] = await PaymentSetting.findOrCreate({ where: { id: 1 }, defaults: {} });
  const fields = ['upi1Phone', 'upi1Name', 'upi2Phone', 'upi2Name', 'upiId', 'accountName', 'instructions'];
  for (const f of fields) {
    if (req.body[f] !== undefined) setting[f] = String(req.body[f]).trim();
  }
  if (req.file) {
    setting.qrImageUrl = `/uploads/qr/${req.file.filename}`;
  }
  setting.updatedBy = req.user.id;
  await setting.save();
  res.json({ success: true, message: 'Payment & QR settings updated.', data: setting });
});

// POST /api/payments/submit-proof (Customer submits payment screenshot / UTR)
const submitPaymentProof = asyncHandler(async (req, res) => {
  const { bookingId, transactionRef, paymentFor = 'full', amount: submittedAmount } = req.body;
  if (!bookingId) throw new ApiError(400, 'bookingId is required.');

  const cleanRef = transactionRef ? String(transactionRef).trim() : '';
  if (!cleanRef && !req.file) {
    throw new ApiError(400, 'Please upload a payment screenshot or enter your transaction reference ID.');
  }

  const booking = await Booking.findByPk(bookingId, { include: [{ model: Vehicle, as: 'vehicle' }] });
  if (!booking) throw new ApiError(404, 'Booking not found.');

  if (req.user && req.user.role !== 'admin' && booking.userId !== req.user.id) {
    throw new ApiError(403, 'You are not authorized to submit payment for this booking.');
  }

  const alreadyApproved = await Payment.findOne({
    where: { bookingId: booking.id, verificationStatus: 'Payment Approved' },
  });
  if (alreadyApproved && paymentFor === 'advance') {
    throw new ApiError(409, 'Advance payment for this booking is already approved.');
  }

  const payAmount =
    paymentFor === 'full'
      ? Number(booking.totalRentalPrice)
      : Number(submittedAmount || booking.advanceAmount || 1000);
  const rentalDays = Math.max(1, Number(booking.rentalDays || 1));
  const pricePerDay = Math.round((Number(booking.totalRentalPrice) / rentalDays) * 100) / 100;

  let payment = await Payment.findOne({
    where: { bookingId: booking.id, verificationStatus: { [require('sequelize').Op.ne]: 'Payment Approved' } },
    order: [['createdAt', 'DESC']],
  });

  if (payment) {
    payment.transactionRef = cleanRef || payment.transactionRef;
    if (req.file) {
      payment.screenshotFilename = req.file.filename;
      payment.screenshotPath = req.file.path;
    }
    payment.amount = payAmount;
    payment.pricePerDay = pricePerDay;
    payment.rentalDays = rentalDays;
    payment.paymentFor = paymentFor;
    payment.paymentMethod = 'Google Pay / UPI QR';
    payment.verificationStatus = 'Payment Submitted';
    payment.status = 'Pending';
    payment.rejectionReason = null;
    await payment.save();
  } else {
    payment = await Payment.create({
      bookingId: booking.id,
      userId: booking.userId,
      receiptNumber: generateReceiptNumber(),
      paymentFor,
      amount: payAmount,
      pricePerDay,
      rentalDays,
      currency: 'INR',
      paymentMethod: 'Google Pay / UPI QR',
      transactionRef: cleanRef || null,
      screenshotFilename: req.file ? req.file.filename : null,
      screenshotPath: req.file ? req.file.path : null,
      verificationStatus: 'Payment Submitted',
      status: 'Pending',
    });
  }

  booking.paymentStatus = 'Payment Submitted';
  if (booking.bookingStatus === 'Pending' || booking.bookingStatus === 'Payment Pending') {
    booking.bookingStatus = 'Payment Submitted';
  }
  await booking.save();

  await Notification.create({
    userId: booking.userId,
    bookingId: booking.id,
    title: `Payment Submitted: ${booking.bookingCode}`,
    message: `Your payment proof (${cleanRef || 'Screenshot'}) for ₹${payAmount} has been submitted for admin verification.`,
    type: 'payment',
  });

  res.status(201).json({
    success: true,
    message: 'Payment proof submitted for admin verification.',
    data: payment,
  });
});

// GET /api/payments/:paymentId/screenshot
const streamPaymentScreenshot = asyncHandler(async (req, res) => {
  const payment = await Payment.findByPk(req.params.paymentId);
  if (!payment || !payment.screenshotPath) throw new ApiError(404, 'Screenshot not found.');
  if (req.user.role !== 'admin' && payment.userId !== req.user.id) {
    throw new ApiError(403, 'Access denied.');
  }
  const resolved = path.resolve(payment.screenshotPath);
  if (!fs.existsSync(resolved)) throw new ApiError(404, 'Screenshot file missing on server.');
  return res.sendFile(resolved);
});

// PUT /api/admin/payments/:id/approve
const adminApprovePayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findByPk(req.params.id);
  if (!payment) throw new ApiError(404, 'Payment not found.');
  if (payment.verificationStatus === 'Payment Approved') {
    return res.json({ success: true, message: 'Payment already approved.', data: payment });
  }

  const booking = await Booking.findByPk(payment.bookingId, { include: [{ model: Vehicle, as: 'vehicle' }] });
  if (!booking) throw new ApiError(404, 'Associated booking not found.');

  const now = new Date();
  if (!payment.receiptNumber) payment.receiptNumber = generateReceiptNumber();
  payment.verificationStatus = 'Payment Approved';
  payment.status = 'Success';
  payment.paidAt = payment.paidAt || now;
  payment.approvedBy = req.user.id;
  payment.approvedByName = req.user.fullName || 'Administrator';
  payment.approvedAt = now;
  payment.receiptGeneratedAt = now;
  payment.rejectionReason = null;
  await payment.save();

  // Create official Receipt record (preventing duplicates via unique payment_id)
  const [receipt] = await Receipt.findOrCreate({
    where: { paymentId: payment.id },
    defaults: {
      receiptNumber: payment.receiptNumber,
      bookingId: booking.id,
      paymentId: payment.id,
      userId: booking.userId,
      totalAmount: payment.amount,
      paymentStatus: 'PAID',
      issuedBy: req.user.id,
      issuedByName: req.user.fullName || 'Administrator',
      issuedAt: now,
    },
  });

  const newPaid = Number(booking.amountPaid || 0) + Number(payment.amount || 0);
  booking.amountPaid = newPaid;
  booking.remainingBalance = Math.max(0, Number(booking.totalRentalPrice) - newPaid);
  booking.pickupPayableAmount =
    booking.remainingBalance + Number(booking.securityDeposit) + Number(booking.additionalDeposit);
  booking.paymentStatus = 'Payment Approved';
  const prevStatus = booking.bookingStatus;
  if (['Pending', 'Payment Pending', 'Payment Submitted'].includes(booking.bookingStatus)) {
    booking.bookingStatus = 'Confirmed';
  }
  await booking.save();

  await BookingStatusHistory.create({
    bookingId: booking.id,
    previousStatus: prevStatus,
    newStatus: booking.bookingStatus,
    changedBy: req.user.id,
    changedByRole: 'admin',
    changedByName: req.user.fullName || 'Administrator',
    note: `Payment approved (${payment.receiptNumber}) for ₹${Number(payment.amount).toLocaleString('en-IN')}. Official receipt generated.`,
  });

  await Notification.create({
    userId: booking.userId,
    bookingId: booking.id,
    title: `Payment Approved: ${payment.receiptNumber}`,
    message: `Your payment of ₹${Number(payment.amount).toLocaleString('en-IN')} for ${booking.bookingCode} is approved! Official PDF receipt is ready.`,
    type: 'payment',
  });

  res.json({
    success: true,
    message: `Payment approved & official receipt ${payment.receiptNumber} generated.`,
    data: { payment, receipt, booking },
  });
});

// PUT /api/admin/payments/:id/reject
const adminRejectPayment = asyncHandler(async (req, res) => {
  const { rejectionReason } = req.body;
  if (!rejectionReason || String(rejectionReason).trim().length < 3) {
    throw new ApiError(400, 'Please provide a rejection reason.');
  }

  const payment = await Payment.findByPk(req.params.id);
  if (!payment) throw new ApiError(404, 'Payment not found.');
  if (payment.verificationStatus === 'Payment Approved') {
    throw new ApiError(400, 'Cannot reject an already approved payment.');
  }

  payment.verificationStatus = 'Payment Rejected';
  payment.status = 'Failed';
  payment.rejectionReason = String(rejectionReason).trim();
  await payment.save();

  const booking = await Booking.findByPk(payment.bookingId);
  if (booking) {
    booking.paymentStatus = 'Payment Rejected';
    booking.bookingStatus = 'Rejected';
    await booking.save();
    await Notification.create({
      userId: booking.userId,
      bookingId: booking.id,
      title: `Payment Rejected: ${booking.bookingCode}`,
      message: `Reason: ${payment.rejectionReason}. Please re-submit your payment proof.`,
      type: 'payment',
    });
  }

  res.json({ success: true, message: 'Payment rejected.', data: payment });
});

// GET /api/payments/my-payments
const getMyPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.findAll({
    where: { userId: req.user.id },
    include: [
      {
        model: Booking,
        as: 'booking',
        include: [{ model: Vehicle, as: 'vehicle' }],
      },
      { model: Receipt, as: 'receipt' },
    ],
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, data: payments });
});

// DELETE /api/admin/payments/:id
const adminDeletePayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findByPk(req.params.id);
  if (!payment) throw new ApiError(404, 'Payment not found.');
  await Receipt.destroy({ where: { paymentId: payment.id } });
  await payment.destroy();
  res.json({ success: true, message: 'Payment record deleted.' });
});

module.exports = {
  getQrCode,
  adminUpdateQrCode,
  submitPaymentProof,
  streamPaymentScreenshot,
  adminApprovePayment,
  adminRejectPayment,
  adminDeletePayment,
  getMyPayments,
};
