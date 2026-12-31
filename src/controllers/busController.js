const { Op } = require('sequelize');
const { Bus, BusImage, BusFacility, BusPricing, Offer, OfferBus } = require('../models');
const ApiError = require('../utils/apiError');
const { asyncHandler, parsePagination, buildMeta, slugify } = require('../utils/helpers');
const { storeBusImage, deleteBusImage } = require('../services/storageService');
const { getBookedRangesForBus, checkBusAvailability } = require('../services/availabilityService');

async function attachStartingPricingAndOffers(buses, { includePricing = false } = {}) {
  const today = new Date().toISOString().slice(0, 10);
  const activeOffers = await Offer.findAll({
    where: {
      isActive: true,
      startDate: { [Op.lte]: today },
      endDate: { [Op.gte]: today },
    },
    include: [{ model: OfferBus, as: 'offerBuses', attributes: ['busId'] }],
  });

  return buses.map((busInstance) => {
    const bus = typeof busInstance.toJSON === 'function' ? busInstance.toJSON() : { ...busInstance };
    const tiers = (bus.pricing || []).filter((p) => p.isActive);

    if (includePricing) {
      const oneDayTier = tiers.find((p) => p.pricingType === 'one_day') || tiers[0] || null;
      const minOffer = tiers.length
        ? Math.min(...tiers.map((p) => Number(p.offerPrice)))
        : null;
      const correspondingOrig = oneDayTier
        ? Number(oneDayTier.originalPrice)
        : minOffer;

      bus.startingOriginalPrice = oneDayTier ? Number(oneDayTier.originalPrice) : correspondingOrig;
      bus.startingOfferPrice = oneDayTier ? Number(oneDayTier.offerPrice) : minOffer;
    } else {
      // Strictly hide all pricing info before the booking flow
      delete bus.pricing;
      delete bus.startingOriginalPrice;
      delete bus.startingOfferPrice;
    }

    const matchingOffers = activeOffers.filter(
      (o) => o.applyToAllBuses || (o.offerBuses || []).some((ob) => ob.busId === bus.id)
    );

    bus.activeOffers = matchingOffers.map((o) => ({
      id: o.id,
      title: o.title,
      code: o.code,
      offerType: o.offerType,
      discountType: o.discountType,
      discountValue: Number(o.discountValue),
      bannerText: o.bannerText,
    }));
    return bus;
  });
}

// GET /api/buses
const listBuses = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    acType,
    seatType,
    minSeats,
    featured,
    status,
    journeyDate,
    returnDate,
    sort = 'featured',
  } = req.query;

  const { page, limit, offset } = parsePagination(req.query, 12, 50);

  const where = {};
  if (status) {
    where.availabilityStatus = status;
  } else if (req.user?.role !== 'admin') {
    where.availabilityStatus = { [Op.ne]: 'Inactive' };
  }

  if (category && category !== 'All') where.category = category;
  if (acType && acType !== 'All') where.acType = acType;
  if (seatType && seatType !== 'All') where.seatType = seatType;
  if (minSeats) where.seatingCapacity = { [Op.gte]: Number(minSeats) };
  if (featured === 'true') where.isFeatured = true;
  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { category: { [Op.like]: `%${search}%` } },
      { brand: { [Op.like]: `%${search}%` } },
      { registrationNumber: { [Op.like]: `%${search}%` } },
      { description: { [Op.like]: `%${search}%` } },
    ];
  }

  let order = [
    ['isFeatured', 'DESC'],
    ['createdAt', 'DESC'],
  ];
  if (sort === 'seats_desc') order = [['seatingCapacity', 'DESC']];
  if (sort === 'seats_asc') order = [['seatingCapacity', 'ASC']];
  if (sort === 'rating_desc') order = [['rating', 'DESC']];
  if (sort === 'newest') order = [['createdAt', 'DESC']];

  const isAdmin = req.user?.role === 'admin';
  const include = [
    { model: BusImage, as: 'images', separate: true, order: [['sortOrder', 'ASC']] },
    { model: BusFacility, as: 'facilities' },
  ];
  if (isAdmin) {
    include.push({ model: BusPricing, as: 'pricing', where: { isActive: true }, required: false });
  }

  const { count, rows } = await Bus.findAndCountAll({
    where,
    include,
    distinct: true,
    order,
    limit,
    offset,
  });

  let enriched = await attachStartingPricingAndOffers(rows, { includePricing: isAdmin });

  // Check date availability if journeyDate & returnDate supplied
  if (journeyDate && returnDate) {
    enriched = await Promise.all(
      enriched.map(async (b) => {
        const avail = await checkBusAvailability(b.id, journeyDate, returnDate);
        return { ...b, isAvailableForDates: avail.available && b.availabilityStatus === 'Available' };
      })
    );
  }

  if (sort === 'price_asc') {
    enriched.sort((a, b) => (a.startingOfferPrice || 999999) - (b.startingOfferPrice || 999999));
  } else if (sort === 'price_desc') {
    enriched.sort((a, b) => (b.startingOfferPrice || 0) - (a.startingOfferPrice || 0));
  }

  res.json({
    success: true,
    data: enriched,
    meta: buildMeta(count, page, limit),
  });
});

// GET /api/buses/categories
const getCategories = asyncHandler(async (_req, res) => {
  const buses = await Bus.findAll({ attributes: ['category'], group: ['category'] });
  const defaults = [
    'AC Seater Bus',
    'Non-AC Seater Bus',
    'AC Sleeper Bus',
    'Non-AC Sleeper Bus',
    'Luxury Tourist Bus',
    'Mini Bus',
  ];
  const merged = Array.from(new Set([...defaults, ...buses.map((b) => b.category)]));
  res.json({ success: true, data: merged });
});

// GET /api/buses/:id (supports numeric ID or slug)
const getBusById = asyncHandler(async (req, res) => {
  const param = req.params.id;
  const where = /^\d+$/.test(param) ? { id: Number(param) } : { slug: param };

  const isAdmin = req.user?.role === 'admin';
  const include = [
    { model: BusImage, as: 'images', separate: true, order: [['sortOrder', 'ASC']] },
    { model: BusFacility, as: 'facilities' },
  ];
  if (isAdmin) {
    include.push({ model: BusPricing, as: 'pricing', where: { isActive: true }, required: false, order: [['minDays', 'ASC']] });
  }

  const bus = await Bus.findOne({
    where,
    include,
  });

  if (!bus) {
    throw new ApiError(404, 'Bus not found.');
  }

  const [enriched] = await attachStartingPricingAndOffers([bus], { includePricing: isAdmin });
  const bookedRanges = await getBookedRangesForBus(bus.id);

  res.json({
    success: true,
    data: { ...enriched, bookedRanges },
  });
});

// POST /api/admin/buses
const createBus = asyncHandler(async (req, res) => {
  const {
    name,
    busCode,
    registrationNumber,
    category,
    brand,
    modelYear,
    seatingCapacity,
    acType,
    seatType,
    fuelType,
    description,
    availabilityStatus,
    isFeatured,
    baseLocation,
    mainImageUrl,
    facilities,
    galleryUrls,
  } = req.body;

  let finalMainUrl = mainImageUrl || '/images/buses/luxury-tourist.jpg';
  let finalMainPublicId = null;
  const galleryUploads = [];

  if (req.files) {
    if (req.files.mainImage?.[0]) {
      const stored = await storeBusImage(req.files.mainImage[0]);
      finalMainUrl = stored.imageUrl;
      finalMainPublicId = stored.publicId;
    }
    if (req.files.gallery?.length) {
      for (const file of req.files.gallery) {
        const stored = await storeBusImage(file);
        galleryUploads.push({ ...stored, caption: name });
      }
    }
  }

  const uniqueCode =
    busCode?.trim().toUpperCase() ||
    `BUS-${Math.floor(1000 + Math.random() * 9000)}`;
  const slug = `${slugify(name)}-${uniqueCode.toLowerCase()}`;

  const bus = await Bus.create({
    busCode: uniqueCode,
    name,
    slug,
    registrationNumber: registrationNumber.trim().toUpperCase(),
    category,
    brand: brand || null,
    modelYear: modelYear ? Number(modelYear) : new Date().getFullYear(),
    seatingCapacity: Number(seatingCapacity),
    acType,
    seatType,
    fuelType: fuelType || 'Diesel',
    description: description || '',
    mainImageUrl: finalMainUrl,
    mainImagePublicId: finalMainPublicId,
    availabilityStatus: availabilityStatus || 'Available',
    isFeatured: isFeatured === true || isFeatured === 'true',
    baseLocation: baseLocation || 'Sempatti Bus Stand, Dindigul',
  });

  // Always add main image as first gallery image
  await BusImage.create({
    busId: bus.id,
    imageUrl: finalMainUrl,
    publicId: finalMainPublicId,
    caption: `${name} - Exterior View`,
    isPrimary: true,
    sortOrder: 0,
  });

  // Uploaded gallery files
  let sortIdx = 1;
  for (const img of galleryUploads) {
    await BusImage.create({
      busId: bus.id,
      imageUrl: img.imageUrl,
      publicId: img.publicId,
      caption: `${name} - Gallery ${sortIdx}`,
      isPrimary: false,
      sortOrder: sortIdx++,
    });
  }

  // Optional gallery URLs array
  if (galleryUrls) {
    const parsedUrls = Array.isArray(galleryUrls)
      ? galleryUrls
      : String(galleryUrls)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    for (const url of parsedUrls) {
      await BusImage.create({
        busId: bus.id,
        imageUrl: url,
        caption: `${name} - Photo ${sortIdx}`,
        isPrimary: false,
        sortOrder: sortIdx++,
      });
    }
  }

  // Facilities
  if (facilities) {
    const parsed = Array.isArray(facilities)
      ? facilities
      : typeof facilities === 'string'
        ? facilities
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
    for (const fac of parsed) {
      await BusFacility.create({
        busId: bus.id,
        facilityName: typeof fac === 'string' ? fac : fac.facilityName,
        iconKey: typeof fac === 'object' ? fac.iconKey : null,
      });
    }
  }

  const created = await Bus.findByPk(bus.id, {
    include: [
      { model: BusImage, as: 'images' },
      { model: BusFacility, as: 'facilities' },
      { model: BusPricing, as: 'pricing' },
    ],
  });

  res.status(201).json({
    success: true,
    message: 'Bus added to fleet successfully.',
    data: created,
  });
});

// PUT /api/admin/buses/:id
const updateBus = asyncHandler(async (req, res) => {
  const bus = await Bus.findByPk(req.params.id);
  if (!bus) throw new ApiError(404, 'Bus not found.');

  const updatable = [
    'name',
    'registrationNumber',
    'category',
    'brand',
    'modelYear',
    'seatingCapacity',
    'acType',
    'seatType',
    'fuelType',
    'description',
    'availabilityStatus',
    'isFeatured',
    'baseLocation',
    'mainImageUrl',
  ];

  for (const field of updatable) {
    if (req.body[field] !== undefined) {
      if (field === 'isFeatured') {
        bus[field] = req.body[field] === true || req.body[field] === 'true';
      } else if (field === 'seatingCapacity' || field === 'modelYear') {
        bus[field] = Number(req.body[field]);
      } else if (field === 'registrationNumber') {
        bus[field] = String(req.body[field]).trim().toUpperCase();
      } else {
        bus[field] = req.body[field];
      }
    }
  }

  if (req.files?.mainImage?.[0]) {
    if (bus.mainImagePublicId) await deleteBusImage(bus.mainImagePublicId);
    const stored = await storeBusImage(req.files.mainImage[0]);
    bus.mainImageUrl = stored.imageUrl;
    bus.mainImagePublicId = stored.publicId;
  }

  await bus.save();

  if (req.files?.gallery?.length) {
    const existingCount = await BusImage.count({ where: { busId: bus.id } });
    let sortIdx = existingCount + 1;
    for (const file of req.files.gallery) {
      const stored = await storeBusImage(file);
      await BusImage.create({
        busId: bus.id,
        imageUrl: stored.imageUrl,
        publicId: stored.publicId,
        caption: `${bus.name} - Gallery ${sortIdx}`,
        isPrimary: false,
        sortOrder: sortIdx++,
      });
    }
  }

  if (req.body.facilities !== undefined) {
    await BusFacility.destroy({ where: { busId: bus.id } });
    const parsed = Array.isArray(req.body.facilities)
      ? req.body.facilities
      : String(req.body.facilities)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    for (const fac of parsed) {
      await BusFacility.create({
        busId: bus.id,
        facilityName: typeof fac === 'string' ? fac : fac.facilityName,
      });
    }
  }

  const updated = await Bus.findByPk(bus.id, {
    include: [
      { model: BusImage, as: 'images', separate: true, order: [['sortOrder', 'ASC']] },
      { model: BusFacility, as: 'facilities' },
      { model: BusPricing, as: 'pricing' },
    ],
  });

  res.json({
    success: true,
    message: 'Bus updated successfully.',
    data: updated,
  });
});

// DELETE /api/admin/buses/:id
const deleteBus = asyncHandler(async (req, res) => {
  const bus = await Bus.findByPk(req.params.id, {
    include: [{ model: BusImage, as: 'images' }],
  });
  if (!bus) throw new ApiError(404, 'Bus not found.');

  for (const img of bus.images || []) {
    if (img.publicId) await deleteBusImage(img.publicId);
  }
  await bus.destroy();

  res.json({
    success: true,
    message: 'Bus deleted successfully.',
  });
});

// DELETE /api/admin/buses/:id/images/:imageId
const deleteBusGalleryImage = asyncHandler(async (req, res) => {
  const image = await BusImage.findOne({
    where: { id: req.params.imageId, busId: req.params.id },
  });
  if (!image) throw new ApiError(404, 'Image not found.');
  if (image.publicId) await deleteBusImage(image.publicId);
  await image.destroy();
  res.json({ success: true, message: 'Gallery image removed.' });
});

module.exports = {
  listBuses,
  getCategories,
  getBusById,
  createBus,
  updateBus,
  deleteBus,
  deleteBusGalleryImage,
};
