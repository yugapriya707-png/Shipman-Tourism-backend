const { VehiclePricing, Vehicle } = require('../models');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../utils/helpers');
const { calculateQuote } = require('../services/pricingService');

// GET /api/pricing/:vehicleId
const getVehiclePricing = asyncHandler(async (req, res) => {
  const { vehicleId } = req.params;
  const vehicle = await Vehicle.findByPk(vehicleId, {
    attributes: ['id', 'name', 'vehicleCode', 'vehicleType', 'seatingCapacity'],
  });
  if (!vehicle) throw new ApiError(404, 'Vehicle not found.');

  const where = { vehicleId };
  if (req.query.includeInactive !== 'true') where.isActive = true;

  const tiers = await VehiclePricing.findAll({
    where,
    order: [['isActive', 'DESC'], ['minDays', 'ASC']],
  });

  res.json({ success: true, data: { vehicle, pricing: tiers } });
});

// POST /api/pricing/calculate
const calculateVehicleQuote = asyncHandler(async (req, res) => {
  const {
    vehicleId,
    journeyDate,
    returnDate,
    rentalDays,
    additionalHelmets = 0,
    extraKm = 0,
    extraHours = 0,
    offerId,
    offerCode,
    hasOriginalLicence = true,
    isDriverBelow21 = false,
  } = req.body;

  if (!vehicleId) {
    throw new ApiError(400, 'vehicleId is required.');
  }

  const effectiveJourney = journeyDate || new Date().toISOString().slice(0, 10);
  let effectiveReturn = returnDate;
  if (!effectiveReturn && rentalDays) {
    const start = new Date(`${effectiveJourney}T00:00:00Z`);
    start.setUTCDate(start.getUTCDate() + Math.max(0, Number(rentalDays) - 1));
    effectiveReturn = start.toISOString().slice(0, 10);
  }

  const quote = await calculateQuote({
    vehicleId,
    journeyDate: effectiveJourney,
    returnDate: effectiveReturn || effectiveJourney,
    rentalDays: rentalDays ? Number(rentalDays) : null,
    additionalHelmets: Number(additionalHelmets) || 0,
    extraKm: Number(extraKm) || 0,
    extraHours: Number(extraHours) || 0,
    offerId: offerId || null,
    offerCode: offerCode || null,
    hasOriginalLicence: hasOriginalLicence !== false && hasOriginalLicence !== 'false',
    isDriverBelow21: isDriverBelow21 === true || isDriverBelow21 === 'true',
  });

  res.json({ success: true, data: quote });
});

// POST /api/admin/pricing
const createPricing = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findByPk(req.body.vehicleId);
  if (!vehicle) throw new ApiError(404, 'Vehicle not found.');

  const isCar = vehicle.vehicleType === 'Car';
  const pricing = await VehiclePricing.create({
    vehicleId: vehicle.id,
    pricingType: req.body.pricingType || 'custom',
    label: req.body.label || 'Custom Package',
    minDays: Number(req.body.minDays || 1),
    maxDays: req.body.maxDays ? Number(req.body.maxDays) : null,
    originalPrice: Number(req.body.originalPrice),
    offerPrice: Number(req.body.offerPrice),
    offerEnabled: req.body.offerEnabled !== false && req.body.offerEnabled !== 'false',
    extraDayRate: req.body.extraDayRate ? Number(req.body.extraDayRate) : Number(req.body.offerPrice),
    kmLimitPerDay: Number(req.body.kmLimitPerDay || (isCar ? 300 : 200)),
    extraKmCharge: Number(req.body.extraKmCharge ?? 5),
    extraHourCharge: Number(req.body.extraHourCharge ?? (isCar ? 300 : 200)),
    extraHelmetChargePerDay: Number(req.body.extraHelmetChargePerDay ?? (isCar ? 0 : 50)),
    advanceAmount: Number(req.body.advanceAmount ?? 1000),
    securityDeposit: Number(req.body.securityDeposit ?? (isCar ? 5000 : 2000)),
    additionalDeposit: Number(req.body.additionalDeposit ?? 5000),
    isActive: req.body.isActive !== false,
    notes: req.body.notes || null,
  });

  res.status(201).json({ success: true, message: 'Pricing package added.', data: pricing });
});

// PUT /api/admin/pricing/:id
const updatePricing = asyncHandler(async (req, res) => {
  const pricing = await VehiclePricing.findByPk(req.params.id);
  if (!pricing) throw new ApiError(404, 'Pricing record not found.');

  const numericFields = [
    'minDays', 'maxDays', 'originalPrice', 'offerPrice', 'extraDayRate',
    'kmLimitPerDay', 'extraKmCharge', 'extraHourCharge', 'extraHelmetChargePerDay',
    'advanceAmount', 'securityDeposit', 'additionalDeposit',
  ];
  const updates = { ...req.body };
  for (const nf of numericFields) {
    if (updates[nf] !== undefined) {
      updates[nf] = updates[nf] === '' || updates[nf] === null ? null : Number(updates[nf]);
    }
  }
  await pricing.update(updates);
  res.json({ success: true, message: 'Rental pricing updated.', data: pricing });
});

// DELETE /api/admin/pricing/:id
const deletePricing = asyncHandler(async (req, res) => {
  const pricing = await VehiclePricing.findByPk(req.params.id);
  if (!pricing) throw new ApiError(404, 'Pricing record not found.');
  await pricing.destroy();
  res.json({ success: true, message: 'Pricing package deleted.' });
});

module.exports = {
  getVehiclePricing,
  calculateVehicleQuote,
  createPricing,
  updatePricing,
  deletePricing,
};
