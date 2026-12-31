const { Op } = require('sequelize');
const { Offer, OfferVehicle, Vehicle } = require('../models');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../utils/helpers');

// GET /api/offers
const listOffers = asyncHandler(async (req, res) => {
  const { type, includeInactive } = req.query;
  const where = {};

  if (includeInactive !== 'true' || req.user?.role !== 'admin') {
    const today = new Date().toISOString().slice(0, 10);
    where.isActive = true;
    where.startDate = { [Op.lte]: today };
    where.endDate = { [Op.gte]: today };
  }

  if (type && type !== 'All') where.offerType = type;

  const offers = await Offer.findAll({
    where,
    include: [
      {
        model: Vehicle,
        as: 'vehicles',
        attributes: ['id', 'name', 'vehicleType', 'category', 'seatingCapacity', 'mainImageUrl'],
        through: { attributes: [] },
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  res.json({ success: true, data: offers });
});

// POST /api/admin/offers
const createOffer = asyncHandler(async (req, res) => {
  const {
    title,
    code,
    offerType = 'General',
    description,
    bannerText,
    discountType,
    discountValue,
    minRentalAmount,
    maxDiscountAmount,
    startDate,
    endDate,
    isActive,
    applyToAllVehicles = true,
    vehicleIds = [],
  } = req.body;

  const offer = await Offer.create({
    title,
    code: String(code).trim().toUpperCase(),
    offerType,
    description: description || '',
    bannerText: bannerText || null,
    discountType,
    discountValue: Number(discountValue),
    minRentalAmount: minRentalAmount ? Number(minRentalAmount) : 0,
    maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : null,
    startDate,
    endDate,
    isActive: isActive !== false && isActive !== 'false',
    applyToAllVehicles: applyToAllVehicles === true || applyToAllVehicles === 'true',
  });

  if (!offer.applyToAllVehicles && Array.isArray(vehicleIds) && vehicleIds.length) {
    for (const vId of vehicleIds) {
      await OfferVehicle.findOrCreate({ where: { offerId: offer.id, vehicleId: Number(vId) } });
    }
  }

  res.status(201).json({ success: true, message: 'Offer created successfully.', data: offer });
});

// PUT /api/admin/offers/:id
const updateOffer = asyncHandler(async (req, res) => {
  const offer = await Offer.findByPk(req.params.id);
  if (!offer) throw new ApiError(404, 'Offer not found.');

  const fields = [
    'title', 'code', 'offerType', 'description', 'bannerText', 'discountType',
    'discountValue', 'minRentalAmount', 'maxDiscountAmount', 'startDate', 'endDate',
    'isActive', 'applyToAllVehicles',
  ];

  for (const f of fields) {
    if (req.body[f] !== undefined) {
      if (f === 'code') offer[f] = String(req.body[f]).trim().toUpperCase();
      else if (f === 'maxDiscountAmount') offer[f] = req.body[f] === '' || req.body[f] === null ? null : Number(req.body[f]);
      else offer[f] = req.body[f];
    }
  }
  await offer.save();

  res.json({ success: true, message: 'Offer updated successfully.', data: offer });
});

// DELETE /api/admin/offers/:id
const deleteOffer = asyncHandler(async (req, res) => {
  const offer = await Offer.findByPk(req.params.id);
  if (!offer) throw new ApiError(404, 'Offer not found.');
  await offer.destroy();
  res.json({ success: true, message: 'Offer deleted successfully.' });
});

module.exports = { listOffers, createOffer, updateOffer, deleteOffer };
