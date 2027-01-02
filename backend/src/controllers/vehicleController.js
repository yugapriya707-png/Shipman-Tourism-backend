const { Op } = require('sequelize');
const { Vehicle, VehicleCategory, VehicleImage, VehiclePricing, Offer, Booking } = require('../models');
const ApiError = require('../utils/apiError');
const { asyncHandler, parsePagination, buildMeta, slugify } = require('../utils/helpers');
const { getBookedRangesForVehicle } = require('../services/availabilityService');

async function attachPricingSummary(vehicles) {
  return vehicles.map((vInstance) => {
    const v = typeof vInstance.toJSON === 'function' ? vInstance.toJSON() : { ...vInstance };
    const tiers = (v.pricing || []).filter((p) => p.isActive);
    const daily = tiers.find((p) => p.pricingType === 'one_day') || tiers[0] || null;
    const weekly = tiers.find((p) => p.pricingType === 'weekly') || null;

    v.dailyOriginalPrice = daily ? Number(daily.originalPrice) : null;
    v.dailyOfferPrice = daily
      ? daily.offerEnabled
        ? Number(daily.offerPrice)
        : Number(daily.originalPrice)
      : null;
    v.weekdayPrice = v.dailyOfferPrice;
    v.weekendPrice = v.dailyOriginalPrice;
    v.dailyOfferEnabled = daily ? Boolean(daily.offerEnabled) : false;
    v.weeklyPrice = weekly
      ? weekly.offerEnabled
        ? Number(weekly.offerPrice)
        : Number(weekly.originalPrice)
      : null;
    v.weeklyOriginalPrice = weekly ? Number(weekly.originalPrice) : null;
    v.securityDeposit = daily ? Number(daily.securityDeposit) : v.vehicleType === 'Car' ? 5000 : 2000;
    return v;
  });
}

// GET /api/vehicles
const listVehicles = asyncHandler(async (req, res) => {
  const { search, vehicleType, category, transmission, hillsOnly, featured, status, includeInactive, pickupDate, dropDate } = req.query;
  const { page, limit, offset } = parsePagination(req.query, 20, 100);

  const where = {};
  if (req.user?.role !== 'admin' || includeInactive !== 'true') {
    where.isActive = true;
    if (!status) where.availabilityStatus = { [Op.ne]: 'Inactive' };
  }
  if (status && status !== 'All') where.availabilityStatus = status;
  if (vehicleType && vehicleType !== 'All') where.vehicleType = vehicleType;
  if (category && category !== 'All') where.category = category;
  if (transmission && transmission !== 'All') where.transmission = transmission;
  if (hillsOnly === 'true') where.suitableForHills = true;
  if (featured === 'true') where.isFeatured = true;
  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { category: { [Op.like]: `%${search}%` } },
      { brand: { [Op.like]: `%${search}%` } },
      { registrationNumber: { [Op.like]: `%${search}%` } },
    ];
  }

  // Filter out vehicles with overlapping bookings when pickupDate & dropDate are specified
  if (pickupDate) {
    const effectiveDrop = dropDate || pickupDate;
    const blockingStatuses = ['Pending', 'Confirmed', 'Payment Pending', 'Payment Submitted', 'Approved'];
    const overlapping = await Booking.findAll({
      attributes: ['vehicleId'],
      where: {
        status: { [Op.in]: blockingStatuses },
        journeyDate: { [Op.lte]: effectiveDrop },
        returnDate: { [Op.gte]: pickupDate },
      },
      raw: true,
    });
    const bookedIds = [...new Set(overlapping.map((b) => b.vehicleId).filter(Boolean))];
    if (bookedIds.length > 0) {
      where.id = { [Op.notIn]: bookedIds };
    }
    if (!status) {
      where.availabilityStatus = 'Available';
    }
  }

  const { count, rows } = await Vehicle.findAndCountAll({
    where,
    include: [
      { model: VehicleImage, as: 'images', separate: true, order: [['sortOrder', 'ASC']] },
      { model: VehiclePricing, as: 'pricing', where: { isActive: true }, required: false },
    ],
    distinct: true,
    order: [
      ['vehicleType', 'ASC'],
      ['isFeatured', 'DESC'],
      ['id', 'ASC'],
    ],
    limit,
    offset,
  });

  const enriched = await attachPricingSummary(rows);
  res.json({ success: true, data: enriched, meta: buildMeta(count, page, limit) });
});

// GET /api/vehicles/categories
const listCategories = asyncHandler(async (_req, res) => {
  const categories = await VehicleCategory.findAll({
    where: { isActive: true },
    order: [['sortOrder', 'ASC']],
  });
  res.json({ success: true, data: categories });
});

// GET /api/vehicles/:id
const getVehicleById = asyncHandler(async (req, res) => {
  const param = req.params.id;
  const where = /^\d+$/.test(param) ? { id: Number(param) } : { slug: param };

  const vehicle = await Vehicle.findOne({
    where,
    include: [
      { model: VehicleImage, as: 'images', separate: true, order: [['sortOrder', 'ASC']] },
      { model: VehiclePricing, as: 'pricing', where: { isActive: true }, required: false, order: [['minDays', 'ASC']] },
    ],
  });

  if (!vehicle) throw new ApiError(404, 'Vehicle not found.');

  const [enriched] = await attachPricingSummary([vehicle]);
  const bookedRanges = await getBookedRangesForVehicle(vehicle.id);
  const today = new Date().toISOString().slice(0, 10);
  const activeOffers = await Offer.findAll({
    where: { isActive: true, startDate: { [Op.lte]: today }, endDate: { [Op.gte]: today } },
  });

  res.json({ success: true, data: { ...enriched, bookedRanges, activeOffers } });
});

// POST /api/admin/vehicles
const createVehicle = asyncHandler(async (req, res) => {
  const {
    name,
    vehicleCode,
    registrationNumber,
    vehicleType = 'Bike',
    category,
    brand,
    modelYear,
    seatingCapacity,
    transmission,
    fuelType,
    engineCc,
    suitableForHills,
    hillConditionNote,
    specsSummary,
    description,
    availabilityStatus,
    isFeatured,
    isActive,
    baseLocation,
    mainImageUrl,
    dailyOriginalPrice,
    dailyOfferPrice,
    weeklyPrice,
  } = req.body;

  let finalMainUrl = mainImageUrl || (vehicleType === 'Car' ? '/images/vehicles/s-presso.png' : '/images/vehicles/ray-zr.png');
  const galleryUrls = [];

  if (req.files?.mainImage?.[0]) {
    finalMainUrl = `/uploads/vehicles/${req.files.mainImage[0].filename}`;
  }
  if (req.files?.gallery?.length) {
    for (const f of req.files.gallery) {
      galleryUrls.push(`/uploads/vehicles/${f.filename}`);
    }
  }

  const code = vehicleCode?.trim().toUpperCase() || `SM-${vehicleType === 'Car' ? 'CR' : 'BK'}-${Math.floor(100 + Math.random() * 900)}`;
  const slug = `${slugify(name)}-${code.toLowerCase()}`;

  const [catRow] = await VehicleCategory.findOrCreate({
    where: { name: category || (vehicleType === 'Car' ? '5-Seater Hatchback / Compact SUV' : 'Sports & Street Bike') },
    defaults: { name: category, vehicleType },
  });

  const vehicle = await Vehicle.create({
    vehicleCode: code,
    name,
    slug,
    registrationNumber: registrationNumber.trim().toUpperCase(),
    vehicleType,
    categoryId: catRow.id,
    category: catRow.name,
    brand: brand || null,
    modelYear: modelYear ? Number(modelYear) : new Date().getFullYear(),
    seatingCapacity: seatingCapacity ? Number(seatingCapacity) : vehicleType === 'Car' ? 5 : 2,
    transmission: transmission || (vehicleType === 'Car' ? 'Manual' : 'Manual'),
    fuelType: fuelType || 'Petrol',
    engineCc: engineCc || null,
    suitableForHills: suitableForHills !== false && suitableForHills !== 'false',
    hillConditionNote: hillConditionNote || null,
    specsSummary: specsSummary || null,
    description: description || '',
    mainImageUrl: finalMainUrl,
    availabilityStatus: availabilityStatus || 'Available',
    isActive: isActive !== false && isActive !== 'false',
    isFeatured: isFeatured === true || isFeatured === 'true',
    baseLocation: baseLocation || 'Sempatti Bus Stand, Dindigul',
  });

  await VehicleImage.create({
    vehicleId: vehicle.id,
    imageUrl: finalMainUrl,
    caption: `${name} – Main`,
    isPrimary: true,
    sortOrder: 0,
  });

  let idx = 1;
  for (const url of galleryUrls) {
    await VehicleImage.create({
      vehicleId: vehicle.id,
      imageUrl: url,
      caption: `${name} – Photo ${idx}`,
      isPrimary: false,
      sortOrder: idx++,
    });
  }

  const isCar = vehicleType === 'Car';
  const dOrig = Number(dailyOriginalPrice || (isCar ? 2500 : 1000));
  const dOffer = Number(dailyOfferPrice || dOrig);
  const wOffer = Number(weeklyPrice || dOffer * 5);

  await VehiclePricing.create({
    vehicleId: vehicle.id,
    pricingType: 'one_day',
    label: 'One-Day Rental',
    minDays: 1,
    maxDays: 6,
    originalPrice: dOrig,
    offerPrice: dOffer,
    extraDayRate: dOffer,
    kmLimitPerDay: isCar ? 300 : 200,
    extraKmCharge: 5,
    extraHourCharge: isCar ? 300 : 200,
    extraHelmetChargePerDay: isCar ? 0 : 50,
    advanceAmount: 1000,
    securityDeposit: isCar ? 5000 : 2000,
    additionalDeposit: 5000,
    isActive: true,
    offerEnabled: true,
  });

  await VehiclePricing.create({
    vehicleId: vehicle.id,
    pricingType: 'weekly',
    label: 'One-Week Rental (7 Days)',
    minDays: 7,
    maxDays: 30,
    originalPrice: dOrig * 7,
    offerPrice: wOffer,
    extraDayRate: Math.round(wOffer / 7),
    kmLimitPerDay: isCar ? 300 : 200,
    extraKmCharge: 5,
    extraHourCharge: isCar ? 300 : 200,
    extraHelmetChargePerDay: isCar ? 0 : 50,
    advanceAmount: 1000,
    securityDeposit: isCar ? 5000 : 2000,
    additionalDeposit: 5000,
    isActive: true,
    offerEnabled: true,
  });

  const created = await Vehicle.findByPk(vehicle.id, {
    include: [
      { model: VehicleImage, as: 'images' },
      { model: VehiclePricing, as: 'pricing' },
    ],
  });

  res.status(201).json({ success: true, message: 'Vehicle added successfully.', data: created });
});

// PUT /api/admin/vehicles/:id
const updateVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findByPk(req.params.id);
  if (!vehicle) throw new ApiError(404, 'Vehicle not found.');

  const fields = [
    'name', 'registrationNumber', 'vehicleType', 'category', 'brand', 'modelYear',
    'seatingCapacity', 'transmission', 'fuelType', 'engineCc', 'suitableForHills',
    'hillConditionNote', 'specsSummary', 'description', 'availabilityStatus',
    'isFeatured', 'isActive', 'baseLocation', 'mainImageUrl',
  ];

  for (const f of fields) {
    if (req.body[f] !== undefined) {
      if (['isFeatured', 'isActive', 'suitableForHills'].includes(f)) {
        vehicle[f] = req.body[f] === true || req.body[f] === 'true';
      } else if (['seatingCapacity', 'modelYear'].includes(f)) {
        vehicle[f] = Number(req.body[f]);
      } else if (f === 'registrationNumber') {
        vehicle[f] = String(req.body[f]).trim().toUpperCase();
      } else {
        vehicle[f] = req.body[f];
      }
    }
  }

  if (req.files?.mainImage?.[0]) {
    vehicle.mainImageUrl = `/uploads/vehicles/${req.files.mainImage[0].filename}`;
    await VehicleImage.update({ isPrimary: false }, { where: { vehicleId: vehicle.id } });
    await VehicleImage.create({
      vehicleId: vehicle.id,
      imageUrl: vehicle.mainImageUrl,
      caption: `${vehicle.name} – Main`,
      isPrimary: true,
      sortOrder: 0,
    });
  }

  await vehicle.save();

  if (req.files?.gallery?.length) {
    const count = await VehicleImage.count({ where: { vehicleId: vehicle.id } });
    let idx = count + 1;
    for (const f of req.files.gallery) {
      await VehicleImage.create({
        vehicleId: vehicle.id,
        imageUrl: `/uploads/vehicles/${f.filename}`,
        caption: `${vehicle.name} – Gallery ${idx}`,
        isPrimary: false,
        sortOrder: idx++,
      });
    }
  }

  const updated = await Vehicle.findByPk(vehicle.id, {
    include: [
      { model: VehicleImage, as: 'images', separate: true, order: [['sortOrder', 'ASC']] },
      { model: VehiclePricing, as: 'pricing' },
    ],
  });

  res.json({ success: true, message: 'Vehicle updated successfully.', data: updated });
});

// DELETE /api/admin/vehicles/:id
const deleteVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findByPk(req.params.id);
  if (!vehicle) throw new ApiError(404, 'Vehicle not found.');
  await vehicle.destroy();
  res.json({ success: true, message: 'Vehicle deleted successfully.' });
});

// DELETE /api/admin/vehicles/:id/images/:imageId
const deleteVehicleImage = asyncHandler(async (req, res) => {
  const img = await VehicleImage.findOne({ where: { id: req.params.imageId, vehicleId: req.params.id } });
  if (!img) throw new ApiError(404, 'Image not found.');
  await img.destroy();
  res.json({ success: true, message: 'Image deleted.' });
});

// PUT /api/admin/vehicles/:id/images/reorder
const reorderVehicleImages = asyncHandler(async (req, res) => {
  const { order } = req.body; // array of image IDs
  if (Array.isArray(order)) {
    for (let i = 0; i < order.length; i++) {
      await VehicleImage.update(
        { sortOrder: i, isPrimary: i === 0 },
        { where: { id: order[i], vehicleId: req.params.id } }
      );
    }
    const first = await VehicleImage.findOne({ where: { vehicleId: req.params.id }, order: [['sortOrder', 'ASC']] });
    if (first) {
      await Vehicle.update({ mainImageUrl: first.imageUrl }, { where: { id: req.params.id } });
    }
  }
  res.json({ success: true, message: 'Gallery order updated.' });
});

// Admin Category CRUD
const createCategory = asyncHandler(async (req, res) => {
  const cat = await VehicleCategory.create(req.body);
  res.status(201).json({ success: true, data: cat });
});

const updateCategory = asyncHandler(async (req, res) => {
  const cat = await VehicleCategory.findByPk(req.params.id);
  if (!cat) throw new ApiError(404, 'Category not found.');
  await cat.update(req.body);
  res.json({ success: true, data: cat });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const cat = await VehicleCategory.findByPk(req.params.id);
  if (!cat) throw new ApiError(404, 'Category not found.');
  await cat.destroy();
  res.json({ success: true, message: 'Category deleted.' });
});

module.exports = {
  listVehicles,
  listCategories,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  deleteVehicleImage,
  reorderVehicleImages,
  createCategory,
  updateCategory,
  deleteCategory,
};
