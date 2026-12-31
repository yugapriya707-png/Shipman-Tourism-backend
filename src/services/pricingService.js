const { Op } = require('sequelize');
const { Vehicle, VehiclePricing, Offer, OfferVehicle } = require('../models');
const { PAYMENT_RULES } = require('../utils/constants');
const { calculateRentalDays } = require('../utils/helpers');
const ApiError = require('../utils/apiError');

function roundMoney(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

async function calculateQuote({
  vehicleId,
  journeyDate,
  returnDate,
  rentalDays: explicitDays = null,
  additionalHelmets = 0,
  extraKm = 0,
  extraHours = 0,
  offerId = null,
  offerCode = null,
  hasOriginalLicence = true,
  isDriverBelow21 = false,
}) {

  const vehicle = await Vehicle.findByPk(vehicleId);
  if (!vehicle) throw new ApiError(404, 'Vehicle not found.');

  const effectiveReturnDate = returnDate || journeyDate;
  const rentalDays = explicitDays ? Math.max(1, Number(explicitDays)) : calculateRentalDays(journeyDate, effectiveReturnDate);
  if (rentalDays <= 0) {
    throw new ApiError(400, 'Booking duration must be at least 1 day.');
  }

  const tiers = await VehiclePricing.findAll({
    where: { vehicleId, isActive: true },
    order: [['minDays', 'ASC']],
  });
  if (!tiers.length) {
    throw new ApiError(404, 'Pricing is not configured for this vehicle yet.');
  }

  const dailyTier = tiers.find((t) => t.pricingType === 'one_day') || tiers[0];
  const dailyOrig = Number(dailyTier.originalPrice);
  const dailyEffective = dailyTier.offerEnabled ? Number(dailyTier.offerPrice) : dailyOrig;

  const pricingTypeUsed = 'one_day';
  const pricingLabel = `${rentalDays} ${rentalDays === 1 ? 'Day' : 'Days'} × ₹${dailyEffective.toLocaleString('en-IN')}/day`;
  const activeTier = dailyTier;

  let baseOriginalPrice = roundMoney(rentalDays * dailyOrig);
  let baseOfferPrice = roundMoney(rentalDays * dailyEffective);

  // Applicable Promo Offers
  const today = journeyDate || new Date().toISOString().slice(0, 10);
  const vehicleOfferRows = await OfferVehicle.findAll({ where: { vehicleId } });
  const vehicleOfferIds = vehicleOfferRows.map((r) => r.vehicleId ? r.offerId : r.offer_id);

  const applicableOffers = await Offer.findAll({
    where: {
      isActive: true,
      startDate: { [Op.lte]: today },
      endDate: { [Op.gte]: today },
      minRentalAmount: { [Op.lte]: baseOfferPrice },
      [Op.or]: [
        { applyToAllVehicles: true },
        ...(vehicleOfferIds.length ? [{ id: { [Op.in]: vehicleOfferIds } }] : []),
      ],
    },
    order: [['createdAt', 'DESC']],
  });

  let appliedOffer = null;
  let promoDiscount = 0;
  if (offerId) {
    appliedOffer = applicableOffers.find((o) => Number(o.id) === Number(offerId)) || null;
  } else if (offerCode) {
    const codeUpper = String(offerCode).trim().toUpperCase();
    appliedOffer = applicableOffers.find((o) => o.code.toUpperCase() === codeUpper) || null;
  }

  if (appliedOffer) {
    if (appliedOffer.discountType === 'percentage') {
      promoDiscount = (baseOfferPrice * Number(appliedOffer.discountValue)) / 100;
      if (appliedOffer.maxDiscountAmount) {
        promoDiscount = Math.min(promoDiscount, Number(appliedOffer.maxDiscountAmount));
      }
    } else {
      promoDiscount = Number(appliedOffer.discountValue);
    }
    promoDiscount = roundMoney(Math.min(promoDiscount, baseOfferPrice));
  }

  const isCar = vehicle.vehicleType === 'Car';
  const helmetsCount = isCar ? 0 : Math.max(0, Number(additionalHelmets) || 0);
  const extraHelmetRate = Number(activeTier.extraHelmetChargePerDay ?? PAYMENT_RULES.EXTRA_HELMET_PER_DAY);
  const helmetCharges = roundMoney(helmetsCount * extraHelmetRate * rentalDays);

  const extraKmCount = Math.max(0, Number(extraKm) || 0);
  const extraKmRate = Number(activeTier.extraKmCharge ?? PAYMENT_RULES.EXTRA_KM_CHARGE);
  const extraKmCharges = roundMoney(extraKmCount * extraKmRate);

  const extraHoursCount = Math.max(0, Number(extraHours) || 0);
  const extraHourRate = Number(
    activeTier.extraHourCharge ?? (isCar ? PAYMENT_RULES.CAR_EXTRA_HOUR_CHARGE : PAYMENT_RULES.BIKE_EXTRA_HOUR_CHARGE)
  );
  const extraHourCharges = roundMoney(extraHoursCount * extraHourRate);

  const baseAfterPromo = roundMoney(Math.max(0, baseOfferPrice - promoDiscount));
  const totalRentalPrice = roundMoney(baseAfterPromo + helmetCharges + extraKmCharges + extraHourCharges);
  const baseSavings = roundMoney(Math.max(0, baseOriginalPrice - baseOfferPrice));
  const discountAmount = roundMoney(baseSavings + promoDiscount);

  const advanceAmount = roundMoney(Number(activeTier.advanceAmount ?? PAYMENT_RULES.ADVANCE_PER_VEHICLE));
  const remainingBalance = roundMoney(Math.max(0, totalRentalPrice - advanceAmount));

  const securityDeposit = roundMoney(
    Number(activeTier.securityDeposit ?? (isCar ? PAYMENT_RULES.CAR_SECURITY_DEPOSIT : PAYMENT_RULES.BIKE_SECURITY_DEPOSIT))
  );
  const requiresAdditionalDeposit = !hasOriginalLicence || Boolean(isDriverBelow21);
  const additionalDeposit = requiresAdditionalDeposit
    ? roundMoney(Number(activeTier.additionalDeposit ?? PAYMENT_RULES.ADDITIONAL_DEPOSIT))
    : 0;

  const pickupPayableAmount = roundMoney(remainingBalance + securityDeposit + additionalDeposit);
  const finalPayableAmount = roundMoney(totalRentalPrice + securityDeposit + additionalDeposit);

  return {
    vehicleId: Number(vehicleId),
    vehicleType: vehicle.vehicleType,
    vehicleName: vehicle.name,
    journeyDate,
    returnDate: effectiveReturnDate,
    rentalDays,
    pricingTypeUsed,
    pricingLabel,
    pricePerDay: dailyEffective,
    originalPricePerDay: dailyOrig,
    kmLimitPerDay: Number(activeTier.kmLimitPerDay ?? (isCar ? 300 : 200)),
    extraKmRate,
    extraHourRate,
    extraHelmetRate,
    originalPrice: baseOriginalPrice,
    baseOfferPrice,
    baseSavings,
    promoDiscount,
    discountAmount,
    offerPrice: baseAfterPromo,
    additionalHelmets: helmetsCount,
    helmetCharges,
    extraKm: extraKmCount,
    extraKmCharges,
    extraHours: extraHoursCount,
    extraHourCharges,
    totalRentalPrice,
    advanceAmount,
    advanceNonRefundable: true,
    remainingBalance,
    securityDeposit,
    additionalDeposit,
    additionalDepositReason: requiresAdditionalDeposit
      ? [
          !hasOriginalLicence ? 'Absence of original physical driving licence' : null,
          isDriverBelow21 ? 'Driver below 21 years of age' : null,
        ]
          .filter(Boolean)
          .join(' & ')
      : null,
    pickupPayableAmount,
    finalPayableAmount,
    appliedOffer: appliedOffer
      ? {
          id: appliedOffer.id,
          title: appliedOffer.title,
          code: appliedOffer.code,
          discountType: appliedOffer.discountType,
          discountValue: Number(appliedOffer.discountValue),
        }
      : null,
  };
}

module.exports = { calculateQuote, roundMoney };
