const {
  RentalRule,
  BusinessSetting,
  YoutubeVideo,
  Agreement,
  Receipt,
  Booking,
  Vehicle,
  Payment,
  User,
} = require('../models');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../utils/helpers');

function extractYoutubeId(url = '') {
  const match = String(url).match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : String(url).trim();
}

// ---------- RENTAL RULES ----------
const getRentalRules = asyncHandler(async (req, res) => {
  const where = req.user?.role === 'admin' && req.query.includeInactive === 'true' ? {} : { isActive: true };
  const rules = await RentalRule.findAll({ where, order: [['sortOrder', 'ASC'], ['id', 'ASC']] });
  res.json({ success: true, data: rules });
});

const createRentalRule = asyncHandler(async (req, res) => {
  const count = await RentalRule.count();
  const rule = await RentalRule.create({
    sortOrder: req.body.sortOrder ? Number(req.body.sortOrder) : count + 1,
    title: req.body.title,
    description: req.body.description,
    isActive: req.body.isActive !== false,
  });
  res.status(201).json({ success: true, message: 'Rental rule added.', data: rule });
});

const updateRentalRule = asyncHandler(async (req, res) => {
  const rule = await RentalRule.findByPk(req.params.id);
  if (!rule) throw new ApiError(404, 'Rental rule not found.');
  await rule.update(req.body);
  res.json({ success: true, message: 'Rental rule updated.', data: rule });
});

const deleteRentalRule = asyncHandler(async (req, res) => {
  const rule = await RentalRule.findByPk(req.params.id);
  if (!rule) throw new ApiError(404, 'Rental rule not found.');
  await rule.destroy();
  res.json({ success: true, message: 'Rental rule deleted.' });
});

// ---------- BUSINESS SETTINGS ----------
const getBusinessSettings = asyncHandler(async (_req, res) => {
  const [settings] = await BusinessSetting.findOrCreate({ where: { id: 1 }, defaults: {} });
  res.json({ success: true, data: settings });
});

const updateBusinessSettings = asyncHandler(async (req, res) => {
  const [settings] = await BusinessSetting.findOrCreate({ where: { id: 1 }, defaults: {} });
  await settings.update(req.body);
  res.json({ success: true, message: 'Business settings updated.', data: settings });
});

// ---------- YOUTUBE VIDEOS ----------
const getYoutubeVideos = asyncHandler(async (req, res) => {
  const where = req.user?.role === 'admin' && req.query.includeInactive === 'true' ? {} : { isActive: true };
  const videos = await YoutubeVideo.findAll({ where, order: [['sortOrder', 'ASC'], ['id', 'ASC']] });
  res.json({ success: true, data: videos });
});

const createYoutubeVideo = asyncHandler(async (req, res) => {
  const { title, description, youtubeUrl, sortOrder, isActive } = req.body;
  const embedId = extractYoutubeId(youtubeUrl);
  const video = await YoutubeVideo.create({
    title,
    description: description || '',
    youtubeUrl,
    embedId,
    sortOrder: sortOrder ? Number(sortOrder) : 1,
    isActive: isActive !== false,
  });
  res.status(201).json({ success: true, message: 'YouTube video added.', data: video });
});

const updateYoutubeVideo = asyncHandler(async (req, res) => {
  const video = await YoutubeVideo.findByPk(req.params.id);
  if (!video) throw new ApiError(404, 'Video not found.');
  const updates = { ...req.body };
  if (updates.youtubeUrl) updates.embedId = extractYoutubeId(updates.youtubeUrl);
  await video.update(updates);
  res.json({ success: true, message: 'YouTube video updated.', data: video });
});

const deleteYoutubeVideo = asyncHandler(async (req, res) => {
  const video = await YoutubeVideo.findByPk(req.params.id);
  if (!video) throw new ApiError(404, 'Video not found.');
  await video.destroy();
  res.json({ success: true, message: 'YouTube video removed.' });
});

// ---------- AGREEMENTS ----------
const listAgreements = asyncHandler(async (_req, res) => {
  const agreements = await Agreement.findAll({
    include: [
      {
        model: Booking,
        as: 'booking',
        include: [{ model: Vehicle, as: 'vehicle' }],
      },
      { model: User, as: 'customer', attributes: ['id', 'fullName', 'phone', 'email'] },
    ],
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, data: agreements });
});

const upsertAgreement = asyncHandler(async (req, res) => {
  const { bookingId, startingKm, customerAddress, stayingPlace, drivingLicenceNo, aadhaarNo, customerSignature, status, notes } = req.body;
  const booking = await Booking.findByPk(bookingId);
  if (!booking) throw new ApiError(404, 'Booking not found.');

  let agreement = await Agreement.findOne({ where: { bookingId: booking.id } });
  if (agreement) {
    await agreement.update({
      startingKm: startingKm !== undefined ? Number(startingKm) : agreement.startingKm,
      customerAddress: customerAddress ?? agreement.customerAddress,
      stayingPlace: stayingPlace ?? agreement.stayingPlace,
      drivingLicenceNo: drivingLicenceNo ?? agreement.drivingLicenceNo,
      aadhaarNo: aadhaarNo ?? agreement.aadhaarNo,
      customerSignature: customerSignature ?? agreement.customerSignature,
      status: status ?? agreement.status,
      notes: notes ?? agreement.notes,
    });
  } else {
    const agreementNumber = `AGR-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${booking.id}`;
    agreement = await Agreement.create({
      agreementNumber,
      bookingId: booking.id,
      userId: booking.userId,
      startingKm: startingKm ? Number(startingKm) : 0,
      customerAddress: customerAddress || '',
      stayingPlace: stayingPlace || booking.destination,
      drivingLicenceNo: drivingLicenceNo || '',
      aadhaarNo: aadhaarNo || '',
      customerSignature: customerSignature || booking.customerName,
      declarationAccepted: true,
      status: status || 'Signed',
      createdBy: req.user.id,
      notes: notes || '',
    });
  }

  const full = await Agreement.findByPk(agreement.id, {
    include: [{ model: Booking, as: 'booking', include: [{ model: Vehicle, as: 'vehicle' }] }],
  });
  res.json({ success: true, message: 'Vehicle rental agreement saved.', data: full });
});

// ---------- RECEIPTS ----------
const listAdminReceipts = asyncHandler(async (_req, res) => {
  const receipts = await Receipt.findAll({
    include: [
      { model: Booking, as: 'booking', include: [{ model: Vehicle, as: 'vehicle' }] },
      { model: Payment, as: 'payment' },
      { model: User, as: 'customer', attributes: ['id', 'fullName', 'phone', 'email'] },
    ],
    order: [['issuedAt', 'DESC']],
  });
  res.json({ success: true, data: receipts });
});

const listMyReceipts = asyncHandler(async (req, res) => {
  const receipts = await Receipt.findAll({
    where: { userId: req.user.id },
    include: [
      { model: Booking, as: 'booking', include: [{ model: Vehicle, as: 'vehicle' }] },
      { model: Payment, as: 'payment' },
    ],
    order: [['issuedAt', 'DESC']],
  });
  res.json({ success: true, data: receipts });
});

const deleteAgreement = asyncHandler(async (req, res) => {
  const ag = await Agreement.findByPk(req.params.id);
  if (!ag) throw new ApiError(404, 'Agreement not found.');
  await ag.destroy();
  res.json({ success: true, message: 'Agreement deleted.' });
});

const deleteReceipt = asyncHandler(async (req, res) => {
  const receipt = await Receipt.findByPk(req.params.id);
  if (!receipt) throw new ApiError(404, 'Receipt not found.');
  await receipt.destroy();
  res.json({ success: true, message: 'Receipt deleted.' });
});

module.exports = {
  getRentalRules,
  createRentalRule,
  updateRentalRule,
  deleteRentalRule,
  getBusinessSettings,
  updateBusinessSettings,
  getYoutubeVideos,
  createYoutubeVideo,
  updateYoutubeVideo,
  deleteYoutubeVideo,
  listAgreements,
  upsertAgreement,
  deleteAgreement,
  listAdminReceipts,
  deleteReceipt,
  listMyReceipts,
};
