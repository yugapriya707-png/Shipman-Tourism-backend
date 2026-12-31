const { Op } = require('sequelize');
const {
  sequelize,
  User,
  CustomerProfile,
  Vehicle,
  Booking,
  BookingDocument,
  Payment,
  Receipt,
  Agreement,
  BookingStatusHistory,
  Notification,
  Offer,
  ContactMessage,
} = require('../models');
const ApiError = require('../utils/apiError');
const { asyncHandler, parsePagination, buildMeta } = require('../utils/helpers');

// GET /api/admin/dashboard
const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalCustomers,
    totalVehicles,
    totalBikes,
    totalCars,
    availableVehicles,
    totalBookings,
    pendingBookings,
    confirmedBookings,
    completedBookings,
    cancelledBookings,
    activeOffers,
    unreadMessages,
    paymentsSum,
    pendingBalanceRows,
    recentBookings,
    allBookings,
  ] = await Promise.all([
    User.count({ where: { role: 'customer' } }),
    Vehicle.count({ where: { isActive: true } }),
    Vehicle.count({ where: { isActive: true, vehicleType: 'Bike' } }),
    Vehicle.count({ where: { isActive: true, vehicleType: 'Car' } }),
    Vehicle.count({ where: { isActive: true, availabilityStatus: 'Available' } }),
    Booking.count(),
    Booking.count({ where: { bookingStatus: { [Op.in]: ['Pending', 'Payment Pending', 'Payment Submitted'] } } }),
    Booking.count({ where: { bookingStatus: { [Op.in]: ['Approved', 'Confirmed'] } } }),
    Booking.count({ where: { bookingStatus: 'Completed' } }),
    Booking.count({ where: { bookingStatus: { [Op.in]: ['Cancelled', 'Rejected'] } } }),
    Offer.count({ where: { isActive: true } }),
    ContactMessage.count({ where: { status: 'New' } }),
    Payment.sum('amount', { where: { status: 'Success' } }),
    Booking.sum('remainingBalance', { where: { bookingStatus: { [Op.notIn]: ['Cancelled', 'Rejected'] } } }),
    Booking.findAll({
      include: [{ model: Vehicle, as: 'vehicle', attributes: ['name', 'vehicleType', 'category', 'registrationNumber'] }],
      order: [['createdAt', 'DESC']],
      limit: 8,
    }),
    Booking.findAll({
      attributes: ['id', 'bookingStatus', 'totalRentalPrice', 'createdAt'],
      order: [['createdAt', 'ASC']],
    }),
  ]);

  const monthsMap = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = d.toISOString().slice(0, 7);
    monthsMap[key] = { month: d.toLocaleString('en-IN', { month: 'short' }), bookings: 0, revenue: 0 };
  }
  for (const b of allBookings) {
    const key = new Date(b.createdAt).toISOString().slice(0, 7);
    if (monthsMap[key]) {
      monthsMap[key].bookings += 1;
      if (!['Cancelled', 'Rejected'].includes(b.bookingStatus)) {
        monthsMap[key].revenue += Number(b.totalRentalPrice || 0);
      }
    }
  }

  res.json({
    success: true,
    data: {
      totalCustomers,
      totalVehicles,
      totalBikes,
      totalCars,
      availableVehicles,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      completedBookings,
      cancelledBookings,
      activeOffers,
      unreadMessages,
      totalRevenue: Number(paymentsSum) || 0,
      pendingBalances: Number(pendingBalanceRows) || 0,
      recentBookings,
      monthlyTrend: Object.values(monthsMap),
      statusDistribution: [
        { name: 'Pending', value: pendingBookings },
        { name: 'Confirmed', value: confirmedBookings },
        { name: 'Completed', value: completedBookings },
        { name: 'Cancelled', value: cancelledBookings },
      ],
    },
  });
});

// GET /api/admin/customers
const getCustomers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const { page, limit, offset } = parsePagination(req.query, 10, 100);
  const where = { role: 'customer' };
  if (search) {
    where[Op.or] = [
      { fullName: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
      { phone: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await User.findAndCountAll({
    where,
    attributes: { exclude: ['passwordHash', 'resetTokenHash', 'resetTokenExpiresAt'] },
    include: [
      { model: CustomerProfile, as: 'customerProfile' },
      { model: Booking, as: 'bookings', attributes: ['id', 'bookingCode', 'totalRentalPrice', 'bookingStatus', 'journeyDate'] },
    ],
    distinct: true,
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });

  res.json({ success: true, data: rows, meta: buildMeta(count, page, limit) });
});

// PUT /api/admin/customers/:id/toggle-status
const toggleCustomerStatus = asyncHandler(async (req, res) => {
  const user = await User.findOne({ where: { id: req.params.id, role: 'customer' } });
  if (!user) throw new ApiError(404, 'Customer not found.');
  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, message: `Customer ${user.isActive ? 'activated' : 'deactivated'}.`, data: { id: user.id, isActive: user.isActive } });
});

// DELETE /api/admin/customers/:id
const deleteCustomer = asyncHandler(async (req, res) => {
  const user = await User.findOne({ where: { id: req.params.id, role: 'customer' } });
  if (!user) throw new ApiError(404, 'Customer not found.');

  await sequelize.transaction(async (t) => {
    const bookings = await Booking.findAll({ where: { userId: user.id }, attributes: ['id'], transaction: t });
    const bookingIds = bookings.map((b) => b.id);
    if (bookingIds.length) {
      await Notification.destroy({ where: { bookingId: { [Op.in]: bookingIds } }, transaction: t });
      await Receipt.destroy({ where: { bookingId: { [Op.in]: bookingIds } }, transaction: t });
      await Agreement.destroy({ where: { bookingId: { [Op.in]: bookingIds } }, transaction: t });
      await Payment.destroy({ where: { bookingId: { [Op.in]: bookingIds } }, transaction: t });
      await BookingDocument.destroy({ where: { bookingId: { [Op.in]: bookingIds } }, transaction: t });
      await BookingStatusHistory.destroy({ where: { bookingId: { [Op.in]: bookingIds } }, transaction: t });
      await Booking.destroy({ where: { id: { [Op.in]: bookingIds } }, transaction: t });
    }
    await Notification.destroy({ where: { userId: user.id }, transaction: t });
    await CustomerProfile.destroy({ where: { userId: user.id }, transaction: t });
    await user.destroy({ transaction: t });
  });

  res.json({ success: true, message: 'Customer record deleted permanently.' });
});

// GET /api/admin/payments
const getAdminPayments = asyncHandler(async (req, res) => {
  const { status, verificationStatus, search } = req.query;
  const { page, limit, offset } = parsePagination(req.query, 15, 100);

  const where = {};
  if (status && status !== 'All') where.status = status;
  if (verificationStatus && verificationStatus !== 'All') where.verificationStatus = verificationStatus;
  if (search) {
    where[Op.or] = [
      { receiptNumber: { [Op.like]: `%${search}%` } },
      { transactionRef: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await Payment.findAndCountAll({
    where,
    include: [
      {
        model: Booking,
        as: 'booking',
        include: [
          { model: Vehicle, as: 'vehicle' },
          { model: BookingDocument, as: 'documents', attributes: ['id', 'documentType', 'originalName', 'verificationStatus'] },
        ],
      },
      { model: User, as: 'customer', attributes: ['id', 'fullName', 'email', 'phone'] },
    ],
    order: [['createdAt', 'DESC']],
    distinct: true,
    limit,
    offset,
  });

  const [totalCollected, totalPendingBalance] = await Promise.all([
    Payment.sum('amount', { where: { status: 'Success' } }),
    Booking.sum('remainingBalance', { where: { bookingStatus: { [Op.notIn]: ['Cancelled', 'Rejected'] } } }),
  ]);

  res.json({
    success: true,
    data: rows,
    summary: {
      totalCollected: Number(totalCollected) || 0,
      totalPendingBalance: Number(totalPendingBalance) || 0,
    },
    meta: buildMeta(count, page, limit),
  });
});

// GET /api/admin/reports
const getReports = asyncHandler(async (req, res) => {
  const period = req.query.period || 'monthly';
  const now = new Date();
  const startDate = new Date();
  if (period === 'daily') startDate.setDate(now.getDate() - 1);
  else if (period === 'weekly') startDate.setDate(now.getDate() - 7);
  else startDate.setDate(now.getDate() - 30);

  const bookings = await Booking.findAll({
    where: { createdAt: { [Op.gte]: startDate } },
    include: [{ model: Vehicle, as: 'vehicle', attributes: ['id', 'name', 'vehicleType', 'category'] }],
    order: [['createdAt', 'DESC']],
  });

  const payments = await Payment.findAll({ where: { status: 'Success', createdAt: { [Op.gte]: startDate } } });

  const vehicles = await Vehicle.findAll({
    include: [{ model: Booking, as: 'bookings', attributes: ['id', 'rentalDays', 'totalRentalPrice', 'bookingStatus'] }],
  });

  const utilization = vehicles.map((v) => {
    const valid = (v.bookings || []).filter((b) => !['Cancelled', 'Rejected'].includes(b.bookingStatus));
    return {
      vehicleId: v.id,
      name: v.name,
      vehicleType: v.vehicleType,
      category: v.category,
      registrationNumber: v.registrationNumber,
      bookingsCount: valid.length,
      bookedDays: valid.reduce((s, b) => s + Number(b.rentalDays || 0), 0),
      revenuePotential: valid.reduce((s, b) => s + Number(b.totalRentalPrice || 0), 0),
    };
  });

  res.json({
    success: true,
    data: {
      period,
      totalBookings: bookings.length,
      periodRevenue: payments.reduce((s, p) => s + Number(p.amount || 0), 0),
      periodBookingValue: bookings.filter((b) => !['Cancelled', 'Rejected'].includes(b.bookingStatus)).reduce((s, b) => s + Number(b.totalRentalPrice || 0), 0),
      utilization: utilization.sort((a, b) => b.bookingsCount - a.bookingsCount),
      recentPeriodBookings: bookings.slice(0, 20),
    },
  });
});

module.exports = {
  getDashboardStats,
  getCustomers,
  toggleCustomerStatus,
  deleteCustomer,
  getAdminPayments,
  getReports,
};
