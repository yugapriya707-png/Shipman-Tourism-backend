const bcrypt = require('bcryptjs');
const env = require('../config/env');
const {
  sequelize,
  User,
  Admin,
  CustomerProfile,
  VehicleCategory,
  Vehicle,
  VehicleImage,
  VehiclePricing,
  Offer,
  Booking,
  Payment,
  Receipt,
  Agreement,
  RentalRule,
  BusinessSetting,
  PaymentSetting,
  YoutubeVideo,
  BookingStatusHistory,
  Notification,
  ContactMessage,
} = require('../models');

function futureDate(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

const INITIAL_CATEGORIES = [
  { name: 'Scooter – City', vehicleType: 'Bike', description: 'Gearless scooters for city & local travel (Not for Hills)', sortOrder: 1 },
  { name: 'Scooter – Hill Travel', vehicleType: 'Bike', description: 'High-torque scooters tuned for Kodaikanal & hill routes', sortOrder: 2 },
  { name: 'Sports & Street Bike', vehicleType: 'Bike', description: '150cc–160cc street bikes for highway & hill rides', sortOrder: 3 },
  { name: 'Cruiser Bike', vehicleType: 'Bike', description: '350cc touring cruisers for long-distance comfort', sortOrder: 4 },
  { name: '5-Seater Hatchback / Compact SUV', vehicleType: 'Car', description: 'Compact 5-seater cars ideal for small families & couples', sortOrder: 5 },
  { name: '7-Seater MPV', vehicleType: 'Car', description: 'Spacious 7-seater family cars for group & hill station trips', sortOrder: 6 },
];

const INITIAL_VEHICLES = [
  {
    vehicleCode: 'SM-BK-01',
    name: 'Yamaha Ray ZR – Not for Hills',
    slug: 'yamaha-ray-zr-city',
    registrationNumber: 'TN 57 SM 1001',
    vehicleType: 'Bike',
    category: 'Scooter – City',
    brand: 'Yamaha',
    modelYear: 2024,
    seatingCapacity: 2,
    transmission: 'Gearless',
    fuelType: 'Petrol',
    engineCc: '125cc',
    suitableForHills: false,
    hillConditionNote: 'Strictly for city & plain roads only (Not for Hills).',
    specsSummary: '125cc • Gearless • 2 Seats • City Travel Only • 1 Helmet Included',
    description:
      'Lightweight, fuel-efficient Yamaha Ray ZR 125cc gearless scooter ideal for Dindigul city errands, local temple visits, and plain-road commuting. Not permitted for hill station ghat roads.',
    mainImageUrl: '/images/vehicles/ray-zr.jpg',
    isFeatured: true,
    rating: 4.7,
    daily: { originalPrice: 800, offerPrice: 500 },
    weekly: { originalPrice: 5600, offerPrice: 3200 },
  },
  {
    vehicleCode: 'SM-BK-02',
    name: 'Yamaha Ray ZR – For Hills',
    slug: 'yamaha-ray-zr-for-hills',
    registrationNumber: 'TN 57 SM 1002',
    vehicleType: 'Bike',
    category: 'Scooter – Hill Travel',
    brand: 'Yamaha',
    modelYear: 2025,
    seatingCapacity: 2,
    transmission: 'Gearless',
    fuelType: 'Petrol',
    engineCc: '125cc Hybrid',
    suitableForHills: true,
    hillConditionNote: 'Approved for Kodaikanal, Sirumalai & Hill Station travel.',
    specsSummary: '125cc Hybrid • Gearless • 2 Seats • Hill Travel Approved • 1 Helmet Included',
    description:
      'Hill-ready Yamaha Ray ZR Street Rally edition with fresh tyres and tuned suspension, approved for Kodaikanal and nearby hill station trips from Sempatti Bus Stand.',
    mainImageUrl: '/images/vehicles/ray-zr-hills.jpg',
    isFeatured: true,
    rating: 4.8,
    daily: { originalPrice: 1000, offerPrice: 700 },
    weekly: { originalPrice: 7000, offerPrice: 4000 },
  },
  {
    vehicleCode: 'SM-BK-03',
    name: 'TVS Apache RTR',
    slug: 'tvs-apache-rtr',
    registrationNumber: 'TN 57 SM 1003',
    vehicleType: 'Bike',
    category: 'Sports & Street Bike',
    brand: 'TVS',
    modelYear: 2024,
    seatingCapacity: 2,
    transmission: 'Manual',
    fuelType: 'Petrol',
    engineCc: '160cc',
    suitableForHills: true,
    hillConditionNote: 'Suitable for highway & hill ghat rides.',
    specsSummary: '160cc • 5-Speed Manual • 2 Seats • Hill & Highway Ready • 1 Helmet Included',
    description:
      'Sporty TVS Apache RTR 160 with sharp disc brakes, strong torque for ghat climbs, and comfortable pillion ergonomics for weekend rides to Kodaikanal or Munnar.',
    mainImageUrl: '/images/vehicles/tvs-apache.jpg',
    isFeatured: true,
    rating: 4.85,
    daily: { originalPrice: 1400, offerPrice: 1000 },
    weekly: { originalPrice: 9800, offerPrice: 5600 },
  },
  {
    vehicleCode: 'SM-BK-04',
    name: 'Yamaha FZ',
    slug: 'yamaha-fz',
    registrationNumber: 'TN 57 SM 1004',
    vehicleType: 'Bike',
    category: 'Sports & Street Bike',
    brand: 'Yamaha',
    modelYear: 2024,
    seatingCapacity: 2,
    transmission: 'Manual',
    fuelType: 'Petrol',
    engineCc: '149cc',
    suitableForHills: true,
    hillConditionNote: 'Suitable for highway & hill rides.',
    specsSummary: '149cc • 5-Speed Manual • 2 Seats • Wide Radial Tyre • 1 Helmet Included',
    description:
      'Refined Yamaha FZ-S streetfighter offering upright riding posture, wide rear grip, and reliable mileage for solo or couple touring across Tamil Nadu.',
    mainImageUrl: '/images/vehicles/yamaha-fz.jpg',
    isFeatured: false,
    rating: 4.8,
    daily: { originalPrice: 1400, offerPrice: 1000 },
    weekly: { originalPrice: 9800, offerPrice: 5600 },
  },
  {
    vehicleCode: 'SM-BK-05',
    name: 'Royal Enfield Meteor 350',
    slug: 'royal-enfield-meteor-350',
    registrationNumber: 'TN 57 SM 1005',
    vehicleType: 'Bike',
    category: 'Cruiser Bike',
    brand: 'Royal Enfield',
    modelYear: 2025,
    seatingCapacity: 2,
    transmission: 'Manual',
    fuelType: 'Petrol',
    engineCc: '349cc',
    suitableForHills: true,
    hillConditionNote: 'Built for long-distance touring & steep hill climbs.',
    specsSummary: '349cc • 5-Speed Manual • 2 Seats • Cruiser Comfort • 1 Helmet Included',
    description:
      'Iconic Royal Enfield Meteor 350 cruiser with effortless low-end torque, plush touring seats, and dual-channel ABS for Kodaikanal, Ooty, and Munnar road trips.',
    mainImageUrl: '/images/vehicles/re-meteor.jpg',
    isFeatured: true,
    rating: 4.95,
    daily: { originalPrice: 1600, offerPrice: 1200 },
    weekly: { originalPrice: 11200, offerPrice: 6400 },
  },
  {
    vehicleCode: 'SM-CR-01',
    name: 'Maruti Suzuki S Presso – 5 Seater',
    slug: 'maruti-suzuki-s-presso-5-seater',
    registrationNumber: 'TN 57 SM 5001',
    vehicleType: 'Car',
    category: '5-Seater Hatchback / Compact SUV',
    brand: 'Maruti Suzuki',
    modelYear: 2024,
    seatingCapacity: 5,
    transmission: 'Manual',
    fuelType: 'Petrol',
    engineCc: '998cc',
    suitableForHills: true,
    hillConditionNote: 'High ground clearance, great for hill stations & family trips.',
    specsSummary: '5 Seater • AC • Manual Transmission • FASTag Equipped • 300 km/day',
    description:
      'Compact, easy-to-drive 5-seater Maruti Suzuki S Presso with chilled AC, high ground clearance, and great fuel economy for family outings and hill station drives.',
    mainImageUrl: '/images/vehicles/s-presso.jpg',
    isFeatured: true,
    rating: 4.8,
    daily: { originalPrice: 2500, offerPrice: 2000 },
    weekly: { originalPrice: 17500, offerPrice: 10000 },
  },
  {
    vehicleCode: 'SM-CR-02',
    name: 'Renault Triber – 7 Seater',
    slug: 'renault-triber-7-seater',
    registrationNumber: 'TN 57 SM 7001',
    vehicleType: 'Car',
    category: '7-Seater MPV',
    brand: 'Renault',
    modelYear: 2025,
    seatingCapacity: 7,
    transmission: 'Manual',
    fuelType: 'Petrol',
    engineCc: '999cc',
    suitableForHills: true,
    hillConditionNote: 'Spacious 7-seater MPV ideal for family & group hill tours.',
    specsSummary: '7 Seater • Dual AC • Manual Transmission • Modular Boot • 300 km/day',
    description:
      'Versatile 7-seater Renault Triber MPV with rear AC vents, comfortable three-row seating, and ample luggage flexibility for Kodaikanal, Madurai, and Sabarimala family trips.',
    mainImageUrl: '/images/vehicles/renault-triber.jpg',
    isFeatured: true,
    rating: 4.9,
    daily: { originalPrice: 3500, offerPrice: 3000 },
    weekly: { originalPrice: 24500, offerPrice: 14000 },
  },
];

const INITIAL_RULES = [
  { title: 'Minimum Driver Age', description: 'Driver must be above 21 years of age (additional ₹5,000 deposit if below 21).' },
  { title: 'Original Driving Licence Compulsory', description: 'Original physical driving licence is compulsory at pickup (₹5,000 additional deposit if not presented).' },
  { title: 'Aadhaar Card Verification', description: 'Customer must submit an Aadhaar card photo or soft copy.' },
  { title: 'One Licence Per Vehicle', description: 'One original driving licence per vehicle must be presented during pickup.' },
  { title: 'Bike Speed Limit', description: 'Bike speed limit is strictly 80 km/hr for rider safety.' },
  { title: 'Bike Kilometre Limit', description: 'Bike kilometre limit is 200 km per day.' },
  { title: 'Car Kilometre Limit', description: 'Car kilometre limit is 300 km per day.' },
  { title: 'Additional Kilometre Charge', description: 'Additional kilometre charge is ₹5 per km beyond the daily limit.' },
  { title: 'One Helmet Included', description: 'One helmet is provided free with each bike/scooter.' },
  { title: 'Additional Helmet Charge', description: 'Additional helmet charge is ₹50 per day per helmet.' },
  { title: 'Bike Extra Hourly Charge', description: 'Additional hourly rental charge for bikes is ₹200 per hour.' },
  { title: 'Car Extra Hourly Charge', description: 'Additional hourly rental charge for cars is ₹300 per hour.' },
  { title: 'Fuel Policy', description: 'Petrol is not included. Customers must fill the required petrol.' },
  { title: 'Pickup Inspection Video', description: 'Customers must inspect and record a video of the vehicle and helmet during pickup.' },
  { title: 'FASTag Policy (Cars)', description: 'Car customers must recharge FASTag when required during highway travel.' },
  { title: 'Non-Refundable Advance', description: 'Vehicle cancellation advance (₹1,000 per vehicle) is non-refundable.' },
  { title: 'Advance Deduction', description: 'Advance payment will be deducted from the final rental amount.' },
  { title: 'Pickup & Return Hub', description: 'Vehicle pickup and return must be at Sempatti Bus Stand, Dindigul.' },
];

async function seedDatabase({ onlyIfEmpty = false } = {}) {
  if (onlyIfEmpty) {
    const existingVehicles = await Vehicle.count();
    if (existingVehicles > 0) return;
  }

  console.log('[SEED] Seeding SHIPMAN TOURISM Bike & Car Rental database...');

  // 1. Admin Account
  const adminPasswordHash = await bcrypt.hash(env.adminSeed.password, 12);
  const [adminAccount] = await Admin.findOrCreate({
    where: { email: env.adminSeed.email.toLowerCase() },
    defaults: {
      fullName: env.adminSeed.name,
      email: env.adminSeed.email.toLowerCase(),
      phone: env.adminSeed.phone,
      passwordHash: adminPasswordHash,
      designation: 'Managing Director',
      department: 'Bike & Car Operations',
      isSuperAdmin: true,
      isActive: true,
    },
  });

  // 2. Demo Customer
  const customerHash = await bcrypt.hash('Customer@123', 12);
  const [demoCustomer] = await User.findOrCreate({
    where: { phone: '9840775651' },
    defaults: {
      fullName: 'Karthikeyan Murugan',
      email: 'customer@shipmantourism.com',
      countryCode: '+91',
      phone: '9840775651',
      mobileVerified: true,
      passwordHash: customerHash,
      role: 'customer',
      isActive: true,
    },
  });
  await CustomerProfile.findOrCreate({
    where: { userId: demoCustomer.id },
    defaults: {
      userId: demoCustomer.id,
      address: '12 Main Road, Sempatti',
      city: 'Dindigul',
      state: 'Tamil Nadu',
      pincode: '624707',
      drivingLicenceNo: 'TN57 20210004512',
    },
  });

  // 3. Categories
  const categoryMap = {};
  for (const cat of INITIAL_CATEGORIES) {
    const [row] = await VehicleCategory.findOrCreate({ where: { name: cat.name }, defaults: cat });
    categoryMap[cat.name] = row.id;
  }

  // 4. Vehicles, Images & Daily/Weekly Pricing
  const createdVehicles = [];
  for (const v of INITIAL_VEHICLES) {
    const [vehicle, wasCreated] = await Vehicle.findOrCreate({
      where: { registrationNumber: v.registrationNumber },
      defaults: {
        vehicleCode: v.vehicleCode,
        name: v.name,
        slug: v.slug,
        registrationNumber: v.registrationNumber,
        vehicleType: v.vehicleType,
        categoryId: categoryMap[v.category] || null,
        category: v.category,
        brand: v.brand,
        modelYear: v.modelYear,
        seatingCapacity: v.seatingCapacity,
        transmission: v.transmission,
        fuelType: v.fuelType,
        engineCc: v.engineCc,
        suitableForHills: v.suitableForHills,
        hillConditionNote: v.hillConditionNote,
        specsSummary: v.specsSummary,
        description: v.description,
        mainImageUrl: v.mainImageUrl,
        availabilityStatus: 'Available',
        isActive: true,
        isFeatured: v.isFeatured,
        baseLocation: 'Sempatti Bus Stand, Dindigul',
        rating: v.rating,
      },
    });
    createdVehicles.push(vehicle);

    if (wasCreated) {
      await VehicleImage.create({
        vehicleId: vehicle.id,
        imageUrl: v.mainImageUrl,
        caption: `${v.name} – Main View`,
        isPrimary: true,
        sortOrder: 0,
      });

      const isCar = v.vehicleType === 'Car';
      const commonPricing = {
        kmLimitPerDay: isCar ? 300 : 200,
        extraKmCharge: 5,
        extraHourCharge: isCar ? 300 : 200,
        extraHelmetChargePerDay: isCar ? 0 : 50,
        advanceAmount: 1000,
        securityDeposit: isCar ? 5000 : 2000,
        additionalDeposit: 5000,
        isActive: true,
        offerEnabled: true,
      };

      await VehiclePricing.create({
        vehicleId: vehicle.id,
        pricingType: 'one_day',
        label: 'One-Day Rental',
        minDays: 1,
        maxDays: 6,
        originalPrice: v.daily.originalPrice,
        offerPrice: v.daily.offerPrice,
        extraDayRate: v.daily.offerPrice,
        ...commonPricing,
      });

      await VehiclePricing.create({
        vehicleId: vehicle.id,
        pricingType: 'weekly',
        label: 'One-Week Rental (7 Days)',
        minDays: 7,
        maxDays: 30,
        originalPrice: v.weekly.originalPrice,
        offerPrice: v.weekly.offerPrice,
        extraDayRate: Math.round(v.weekly.offerPrice / 7),
        ...commonPricing,
      });
    }
  }

  // 5. Offers
  const offerSeeds = [
    {
      title: 'Kodaikanal Hill Ride Special',
      code: 'HILLS10',
      offerType: 'Hill Station',
      description: 'Flat 10% extra discount on hill-approved bikes and cars for Kodaikanal & Munnar trips.',
      bannerText: '10% Off Hill Travel',
      discountType: 'percentage',
      discountValue: 10,
      minRentalAmount: 1000,
      maxDiscountAmount: 1000,
      startDate: futureDate(-5),
      endDate: futureDate(120),
      isActive: true,
      applyToAllVehicles: true,
    },
    {
      title: 'Weekly Family Car Saver',
      code: 'WEEKCAR500',
      offerType: 'Weekly Package',
      description: 'Flat ₹500 additional off on 7-day car rentals (S Presso & Triber).',
      bannerText: 'Save ₹500 on Weekly Cars',
      discountType: 'fixed',
      discountValue: 500,
      minRentalAmount: 9000,
      maxDiscountAmount: 500,
      startDate: futureDate(-5),
      endDate: futureDate(120),
      isActive: true,
      applyToAllVehicles: true,
    },
  ];
  for (const o of offerSeeds) {
    await Offer.findOrCreate({ where: { code: o.code }, defaults: o });
  }

  // 6. Rental Rules (18 Rules)
  const rulesCount = await RentalRule.count();
  if (rulesCount === 0) {
    for (let i = 0; i < INITIAL_RULES.length; i++) {
      await RentalRule.create({
        sortOrder: i + 1,
        title: INITIAL_RULES[i].title,
        description: INITIAL_RULES[i].description,
        isActive: true,
      });
    }
  }

  // 7. Business Settings & Payment Settings
  await BusinessSetting.findOrCreate({ where: { id: 1 }, defaults: {} });
  await PaymentSetting.findOrCreate({ where: { id: 1 }, defaults: {} });

  // 8. YouTube Video
  const ytCount = await YoutubeVideo.count();
  if (ytCount === 0) {
    await YoutubeVideo.create({
      title: 'SHIPMAN TOURISM – Vehicle Instructions & Rental Information',
      description:
        'Watch our quick guide on pickup inspection, helmet usage, original driving licence verification, and Sempatti Bus Stand pickup instructions.',
      youtubeUrl: 'https://youtu.be/F2gp5mJOYQ8?si=ja0Sp1oDmbAxdHl4',
      embedId: 'F2gp5mJOYQ8',
      sortOrder: 1,
      isActive: true,
    });
  }

  // 9. Sample Booking, Payment, Receipt & Agreement
  const existingBookings = await Booking.count();
  if (existingBookings === 0 && createdVehicles.length > 0) {
    const sampleVehicle = createdVehicles[4] || createdVehicles[0]; // RE Meteor
    const [sampleBooking] = await Booking.findOrCreate({
      where: { bookingCode: 'SM-DEMO-2026' },
      defaults: {
        bookingCode: 'SM-DEMO-2026',
        userId: demoCustomer.id,
        vehicleId: sampleVehicle.id,
        customerName: demoCustomer.fullName,
        mobileNumber: demoCustomer.phone,
        whatsappNumber: demoCustomer.phone,
        email: demoCustomer.email,
        pickupLocation: 'Sempatti Bus Stand, Dindigul',
        destination: 'Kodaikanal',
        journeyDate: futureDate(5),
        pickupTime: '06:30 AM',
        returnDate: futureDate(7),
        returnTime: '07:30 PM',
        rentalDays: 3,
        pricingTypeUsed: 'one_day',
        additionalHelmets: 1,
        hasOriginalLicence: true,
        isDriverBelow21: false,
        originalPrice: 4800,
        discountAmount: 1200,
        offerPrice: 3600,
        helmetCharges: 150,
        totalRentalPrice: 3750,
        advanceAmount: 1000,
        securityDeposit: 2000,
        additionalDeposit: 0,
        remainingBalance: 2750,
        pickupPayableAmount: 4750,
        finalPayableAmount: 5750,
        amountPaid: 1000,
        bookingStatus: 'Confirmed',
        paymentStatus: 'Payment Approved',
      },
    });

    const [samplePayment] = await Payment.findOrCreate({
      where: { receiptNumber: 'RCPT-DEMO-2026' },
      defaults: {
        bookingId: sampleBooking.id,
        userId: demoCustomer.id,
        receiptNumber: 'RCPT-DEMO-2026',
        paymentFor: 'advance',
        amount: 1000,
        pricePerDay: 1200,
        rentalDays: 3,
        paymentMethod: 'Google Pay / UPI',
        transactionRef: '436512009988',
        verificationStatus: 'Payment Approved',
        status: 'Success',
        approvedBy: adminAccount.id,
        approvedByName: adminAccount.fullName,
        approvedAt: new Date(),
        receiptGeneratedAt: new Date(),
        paidAt: new Date(),
      },
    });

    await Receipt.findOrCreate({
      where: { paymentId: samplePayment.id },
      defaults: {
        receiptNumber: samplePayment.receiptNumber,
        bookingId: sampleBooking.id,
        paymentId: samplePayment.id,
        userId: demoCustomer.id,
        totalAmount: 1000,
        paymentStatus: 'PAID',
        issuedBy: adminAccount.id,
        issuedByName: adminAccount.fullName,
      },
    });

    await Agreement.findOrCreate({
      where: { bookingId: sampleBooking.id },
      defaults: {
        agreementNumber: 'AGR-DEMO-2026',
        bookingId: sampleBooking.id,
        userId: demoCustomer.id,
        startingKm: 14250,
        customerAddress: '12 Main Road, Sempatti, Dindigul',
        stayingPlace: 'Kodaikanal Lake View Cottage',
        drivingLicenceNo: 'TN57 20210004512',
        aadhaarNo: 'XXXX-XXXX-4512',
        customerSignature: demoCustomer.fullName,
        declarationAccepted: true,
        status: 'Signed',
        createdBy: adminAccount.id,
      },
    });

    await BookingStatusHistory.create({
      bookingId: sampleBooking.id,
      previousStatus: 'Pending',
      newStatus: 'Confirmed',
      changedBy: adminAccount.id,
      changedByRole: 'admin',
      changedByName: adminAccount.fullName,
      note: 'Advance ₹1,000 verified & approved.',
    });

    await Notification.create({
      userId: demoCustomer.id,
      bookingId: sampleBooking.id,
      title: 'Booking Confirmed: SM-DEMO-2026',
      message: 'Your Royal Enfield Meteor 350 booking is confirmed. Bring your original physical driving licence at Sempatti Bus Stand.',
      type: 'booking',
    });

    await ContactMessage.create({
      name: 'Praveen Kumar',
      phone: '9876543210',
      email: 'praveen@example.com',
      subject: 'Triber 7-Seater Kodaikanal Enquiry',
      message: 'Looking for Renault Triber for 3 days next weekend from Sempatti Bus Stand.',
      status: 'New',
    });
  }

  console.log('[SEED] Done! Admin:', env.adminSeed.email, '| Demo Customer: 9840775651');
}

if (require.main === module) {
  (async () => {
    try {
      await sequelize.authenticate();
      await sequelize.sync();
      await seedDatabase({ onlyIfEmpty: false });
      process.exit(0);
    } catch (err) {
      console.error('[SEED ERROR]', err);
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase };
