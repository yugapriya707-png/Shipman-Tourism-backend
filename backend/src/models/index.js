const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

// 1. users (Customers)
const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    fullName: { type: DataTypes.STRING(120), allowNull: false, defaultValue: 'Shipman Guest', field: 'full_name' },
    email: { type: DataTypes.STRING(160), allowNull: true, unique: true, validate: { isEmail: true } },
    countryCode: { type: DataTypes.STRING(8), allowNull: false, defaultValue: '+91', field: 'country_code' },
    phone: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    mobileVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'mobile_verified' },
    passwordHash: { type: DataTypes.STRING(255), allowNull: true, field: 'password_hash' },
    role: { type: DataTypes.ENUM('customer', 'admin'), allowNull: false, defaultValue: 'customer' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    resetTokenHash: { type: DataTypes.STRING(255), allowNull: true, field: 'reset_token_hash' },
    resetTokenExpiresAt: { type: DataTypes.DATE, allowNull: true, field: 'reset_token_expires_at' },
    lastLoginAt: { type: DataTypes.DATE, allowNull: true, field: 'last_login_at' },
  },
  { tableName: 'users', indexes: [{ fields: ['phone'], unique: true }, { fields: ['role'] }] }
);

// 2. admins
const Admin = sequelize.define(
  'Admin',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    fullName: { type: DataTypes.STRING(120), allowNull: false, field: 'full_name' },
    email: { type: DataTypes.STRING(160), allowNull: false, unique: true, validate: { isEmail: true } },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false, field: 'password_hash' },
    designation: { type: DataTypes.STRING(100), allowNull: false, defaultValue: 'Managing Director' },
    department: { type: DataTypes.STRING(100), allowNull: false, defaultValue: 'Fleet & Operations' },
    isSuperAdmin: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_super_admin' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    lastLoginAt: { type: DataTypes.DATE, allowNull: true, field: 'last_login_at' },
  },
  { tableName: 'admins', indexes: [{ fields: ['email'], unique: true }] }
);

// 3. otp_verifications
const OtpVerification = sequelize.define(
  'OtpVerification',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    countryCode: { type: DataTypes.STRING(8), allowNull: false, defaultValue: '+91', field: 'country_code' },
    mobileNumber: { type: DataTypes.STRING(20), allowNull: false, field: 'mobile_number' },
    fullPhone: { type: DataTypes.STRING(28), allowNull: false, field: 'full_phone' },
    otpHash: { type: DataTypes.STRING(255), allowNull: false, field: 'otp_hash' },
    purpose: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'login' },
    expiresAt: { type: DataTypes.DATE, allowNull: false, field: 'expires_at' },
    attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    maxAttempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 5, field: 'max_attempts' },
    isUsed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_used' },
    verifiedAt: { type: DataTypes.DATE, allowNull: true, field: 'verified_at' },
    ipAddress: { type: DataTypes.STRING(64), allowNull: true, field: 'ip_address' },
    providerMessageId: { type: DataTypes.STRING(120), allowNull: true, field: 'provider_message_id' },
  },
  { tableName: 'otp_verifications' }
);

// 4. customer_profiles
const CustomerProfile = sequelize.define(
  'CustomerProfile',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, unique: true, field: 'user_id' },
    address: { type: DataTypes.TEXT, allowNull: true },
    city: { type: DataTypes.STRING(100), allowNull: true, defaultValue: 'Dindigul' },
    state: { type: DataTypes.STRING(100), allowNull: true, defaultValue: 'Tamil Nadu' },
    pincode: { type: DataTypes.STRING(10), allowNull: true },
    emergencyContact: { type: DataTypes.STRING(20), allowNull: true, field: 'emergency_contact' },
    drivingLicenceNo: { type: DataTypes.STRING(60), allowNull: true, field: 'driving_licence_no' },
    dateOfBirth: { type: DataTypes.DATEONLY, allowNull: true, field: 'date_of_birth' },
  },
  { tableName: 'customer_profiles' }
);

// 5. vehicle_categories
const VehicleCategory = sequelize.define(
  'VehicleCategory',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(80), allowNull: false, unique: true },
    vehicleType: { type: DataTypes.ENUM('Bike', 'Car'), allowNull: false, field: 'vehicle_type' },
    description: { type: DataTypes.STRING(255), allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'sort_order' },
  },
  { tableName: 'vehicle_categories' }
);

// 6. vehicles (Bikes & Cars ONLY)
const Vehicle = sequelize.define(
  'Vehicle',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    vehicleCode: { type: DataTypes.STRING(30), allowNull: false, unique: true, field: 'vehicle_code' },
    name: { type: DataTypes.STRING(150), allowNull: false },
    slug: { type: DataTypes.STRING(180), allowNull: false, unique: true },
    registrationNumber: { type: DataTypes.STRING(40), allowNull: false, unique: true, field: 'registration_number' },
    vehicleType: { type: DataTypes.ENUM('Bike', 'Car'), allowNull: false, field: 'vehicle_type' },
    categoryId: { type: DataTypes.INTEGER, allowNull: true, field: 'category_id' },
    category: { type: DataTypes.STRING(80), allowNull: false },
    brand: { type: DataTypes.STRING(80), allowNull: true },
    modelYear: { type: DataTypes.INTEGER, allowNull: true, field: 'model_year' },
    seatingCapacity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 2, field: 'seating_capacity' },
    transmission: {
      type: DataTypes.ENUM('Gearless', 'Manual', 'Automatic'),
      allowNull: false,
      defaultValue: 'Manual',
    },
    fuelType: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Petrol', field: 'fuel_type' },
    engineCc: { type: DataTypes.STRING(30), allowNull: true, field: 'engine_cc' },
    suitableForHills: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'suitable_for_hills' },
    hillConditionNote: { type: DataTypes.STRING(200), allowNull: true, field: 'hill_condition_note' },
    specsSummary: { type: DataTypes.TEXT, allowNull: true, field: 'specs_summary' },
    description: { type: DataTypes.TEXT, allowNull: true },
    mainImageUrl: { type: DataTypes.STRING(500), allowNull: false, field: 'main_image_url' },
    availabilityStatus: {
      type: DataTypes.ENUM('Available', 'Booked', 'Maintenance', 'Inactive'),
      allowNull: false,
      defaultValue: 'Available',
      field: 'availability_status',
    },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    isFeatured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_featured' },
    baseLocation: { type: DataTypes.STRING(150), allowNull: false, defaultValue: 'Sempatti Bus Stand, Dindigul', field: 'base_location' },
    rating: { type: DataTypes.DECIMAL(3, 2), allowNull: false, defaultValue: 4.8 },
  },
  {
    tableName: 'vehicles',
    indexes: [
      { fields: ['vehicle_type'] },
      { fields: ['category'] },
      { fields: ['availability_status'] },
      { fields: ['is_active'] },
    ],
  }
);

// 7. vehicle_images
const VehicleImage = sequelize.define(
  'VehicleImage',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    vehicleId: { type: DataTypes.INTEGER, allowNull: false, field: 'vehicle_id' },
    imageUrl: { type: DataTypes.STRING(500), allowNull: false, field: 'image_url' },
    caption: { type: DataTypes.STRING(150), allowNull: true },
    isPrimary: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_primary' },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'sort_order' },
  },
  { tableName: 'vehicle_images', indexes: [{ fields: ['vehicle_id'] }] }
);

// 8. vehicle_pricing (Daily, Weekly, Custom packages — independently editable)
const VehiclePricing = sequelize.define(
  'VehiclePricing',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    vehicleId: { type: DataTypes.INTEGER, allowNull: false, field: 'vehicle_id' },
    pricingType: {
      type: DataTypes.ENUM('one_day', 'weekly', 'custom'),
      allowNull: false,
      field: 'pricing_type',
    },
    label: { type: DataTypes.STRING(100), allowNull: false },
    minDays: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, field: 'min_days' },
    maxDays: { type: DataTypes.INTEGER, allowNull: true, field: 'max_days' },
    originalPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'original_price' },
    offerPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'offer_price' },
    offerEnabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'offer_enabled' },
    extraDayRate: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'extra_day_rate' },
    kmLimitPerDay: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 200, field: 'km_limit_per_day' },
    extraKmCharge: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 5, field: 'extra_km_charge' },
    extraHourCharge: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 200, field: 'extra_hour_charge' },
    extraHelmetChargePerDay: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 50, field: 'extra_helmet_charge_per_day' },
    advanceAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 1000, field: 'advance_amount' },
    securityDeposit: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 2000, field: 'security_deposit' },
    additionalDeposit: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 5000, field: 'additional_deposit' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    notes: { type: DataTypes.STRING(255), allowNull: true },
  },
  { tableName: 'vehicle_pricing', indexes: [{ fields: ['vehicle_id', 'is_active'] }] }
);

// 9. offers & offer_vehicles
const Offer = sequelize.define(
  'Offer',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING(160), allowNull: false },
    code: { type: DataTypes.STRING(40), allowNull: false, unique: true },
    offerType: { type: DataTypes.STRING(60), allowNull: false, field: 'offer_type' },
    description: { type: DataTypes.TEXT, allowNull: true },
    bannerText: { type: DataTypes.STRING(120), allowNull: true, field: 'banner_text' },
    discountType: { type: DataTypes.ENUM('percentage', 'fixed'), allowNull: false, field: 'discount_type' },
    discountValue: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'discount_value' },
    minRentalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'min_rental_amount' },
    maxDiscountAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: true, field: 'max_discount_amount' },
    startDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'start_date' },
    endDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'end_date' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    applyToAllVehicles: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'apply_to_all_vehicles' },
  },
  { tableName: 'offers' }
);

const OfferVehicle = sequelize.define(
  'OfferVehicle',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    offerId: { type: DataTypes.INTEGER, allowNull: false, field: 'offer_id' },
    vehicleId: { type: DataTypes.INTEGER, allowNull: false, field: 'vehicle_id' },
  },
  { tableName: 'offer_vehicles' }
);

// 10. bookings
const Booking = sequelize.define(
  'Booking',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    bookingCode: { type: DataTypes.STRING(30), allowNull: false, unique: true, field: 'booking_code' },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    vehicleId: { type: DataTypes.INTEGER, allowNull: false, field: 'vehicle_id' },
    offerId: { type: DataTypes.INTEGER, allowNull: true, field: 'offer_id' },
    customerName: { type: DataTypes.STRING(120), allowNull: false, field: 'customer_name' },
    mobileNumber: { type: DataTypes.STRING(20), allowNull: false, field: 'mobile_number' },
    whatsappNumber: { type: DataTypes.STRING(20), allowNull: true, field: 'whatsapp_number' },
    email: { type: DataTypes.STRING(160), allowNull: true },
    pickupLocation: { type: DataTypes.STRING(200), allowNull: false, defaultValue: 'Sempatti Bus Stand, Dindigul', field: 'pickup_location' },
    destination: { type: DataTypes.STRING(200), allowNull: false },
    journeyDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'journey_date' },
    pickupTime: { type: DataTypes.STRING(20), allowNull: false, field: 'pickup_time' },
    returnDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'return_date' },
    returnTime: { type: DataTypes.STRING(20), allowNull: false, field: 'return_time' },
    rentalDays: { type: DataTypes.INTEGER, allowNull: false, field: 'rental_days' },
    pricingTypeUsed: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'one_day', field: 'pricing_type_used' },
    additionalHelmets: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'additional_helmets' },
    extraKm: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'extra_km' },
    extraHours: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'extra_hours' },
    hasOriginalLicence: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'has_original_licence' },
    isDriverBelow21: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_driver_below_21' },
    additionalRequirements: { type: DataTypes.TEXT, allowNull: true, field: 'additional_requirements' },
    originalPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'original_price' },
    discountAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'discount_amount' },
    offerPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'offer_price' },
    helmetCharges: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'helmet_charges' },
    extraKmCharges: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'extra_km_charges' },
    extraHourCharges: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'extra_hour_charges' },
    totalRentalPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'total_rental_price' },
    advanceAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 1000, field: 'advance_amount' },
    securityDeposit: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 2000, field: 'security_deposit' },
    additionalDeposit: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'additional_deposit' },
    remainingBalance: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'remaining_balance' },
    pickupPayableAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'pickup_payable_amount' },
    finalPayableAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'final_payable_amount' },
    amountPaid: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'amount_paid' },
    bookingStatus: {
      type: DataTypes.ENUM(
        'Pending',
        'Confirmed',
        'Payment Pending',
        'Payment Submitted',
        'Approved',
        'Rejected',
        'Cancelled',
        'Completed'
      ),
      allowNull: false,
      defaultValue: 'Pending',
      field: 'booking_status',
    },
    paymentStatus: {
      type: DataTypes.ENUM('Payment Pending', 'Payment Submitted', 'Payment Approved', 'Payment Rejected', 'Advance Paid', 'Fully Paid', 'Refunded'),
      allowNull: false,
      defaultValue: 'Payment Pending',
      field: 'payment_status',
    },
    cancellationReason: { type: DataTypes.TEXT, allowNull: true, field: 'cancellation_reason' },
    adminNotes: { type: DataTypes.TEXT, allowNull: true, field: 'admin_notes' },
  },
  { tableName: 'bookings', indexes: [{ fields: ['user_id'] }, { fields: ['vehicle_id'] }, { fields: ['booking_status'] }] }
);

// 11. booking_documents
const BookingDocument = sequelize.define(
  'BookingDocument',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    bookingId: { type: DataTypes.INTEGER, allowNull: false, field: 'booking_id' },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    documentType: { type: DataTypes.ENUM('driving_licence_front', 'driving_licence_back', 'aadhaar_card'), allowNull: false, field: 'document_type' },
    originalName: { type: DataTypes.STRING(255), allowNull: false, field: 'original_name' },
    storedFilename: { type: DataTypes.STRING(255), allowNull: false, unique: true, field: 'stored_filename' },
    mimeType: { type: DataTypes.STRING(100), allowNull: false, field: 'mime_type' },
    fileSize: { type: DataTypes.INTEGER, allowNull: false, field: 'file_size' },
    storagePath: { type: DataTypes.STRING(500), allowNull: false, field: 'storage_path' },
    verificationStatus: { type: DataTypes.ENUM('Pending', 'Verified', 'Rejected'), allowNull: false, defaultValue: 'Pending', field: 'verification_status' },
    rejectionReason: { type: DataTypes.STRING(255), allowNull: true, field: 'rejection_reason' },
  },
  { tableName: 'booking_documents' }
);

// 12. payments
const Payment = sequelize.define(
  'Payment',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    bookingId: { type: DataTypes.INTEGER, allowNull: false, field: 'booking_id' },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    receiptNumber: { type: DataTypes.STRING(40), allowNull: false, unique: true, field: 'receipt_number' },
    paymentFor: { type: DataTypes.ENUM('advance', 'balance', 'deposit', 'full', 'refund'), allowNull: false, defaultValue: 'advance', field: 'payment_for' },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    pricePerDay: { type: DataTypes.DECIMAL(10, 2), allowNull: true, field: 'price_per_day' },
    rentalDays: { type: DataTypes.INTEGER, allowNull: true, field: 'rental_days' },
    currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'INR' },
    paymentMethod: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'UPI QR', field: 'payment_method' },
    transactionRef: { type: DataTypes.STRING(120), allowNull: true, field: 'transaction_ref' },
    screenshotFilename: { type: DataTypes.STRING(255), allowNull: true, field: 'screenshot_filename' },
    screenshotPath: { type: DataTypes.STRING(500), allowNull: true, field: 'screenshot_path' },
    verificationStatus: {
      type: DataTypes.ENUM('Payment Pending', 'Payment Submitted', 'Under Verification', 'Payment Approved', 'Payment Rejected'),
      allowNull: false,
      defaultValue: 'Payment Pending',
      field: 'verification_status',
    },
    status: { type: DataTypes.ENUM('Pending', 'Success', 'Failed', 'Refunded'), allowNull: false, defaultValue: 'Pending' },
    rejectionReason: { type: DataTypes.TEXT, allowNull: true, field: 'rejection_reason' },
    approvedBy: { type: DataTypes.INTEGER, allowNull: true, field: 'approved_by' },
    approvedByName: { type: DataTypes.STRING(120), allowNull: true, field: 'approved_by_name' },
    approvedAt: { type: DataTypes.DATE, allowNull: true, field: 'approved_at' },
    receiptGeneratedAt: { type: DataTypes.DATE, allowNull: true, field: 'receipt_generated_at' },
    paidAt: { type: DataTypes.DATE, allowNull: true, field: 'paid_at' },
  },
  { tableName: 'payments' }
);

// 13. receipts
const Receipt = sequelize.define(
  'Receipt',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    receiptNumber: { type: DataTypes.STRING(40), allowNull: false, unique: true, field: 'receipt_number' },
    bookingId: { type: DataTypes.INTEGER, allowNull: false, field: 'booking_id' },
    paymentId: { type: DataTypes.INTEGER, allowNull: false, unique: true, field: 'payment_id' },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    totalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'total_amount' },
    paymentStatus: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'PAID', field: 'payment_status' },
    issuedBy: { type: DataTypes.INTEGER, allowNull: true, field: 'issued_by' },
    issuedByName: { type: DataTypes.STRING(120), allowNull: true, field: 'issued_by_name' },
    issuedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'issued_at' },
  },
  { tableName: 'receipts' }
);

// 14. agreements (Digital Vehicle Rental Agreement)
const Agreement = sequelize.define(
  'Agreement',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    agreementNumber: { type: DataTypes.STRING(40), allowNull: false, unique: true, field: 'agreement_number' },
    bookingId: { type: DataTypes.INTEGER, allowNull: false, unique: true, field: 'booking_id' },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    startingKm: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0, field: 'starting_km' },
    customerAddress: { type: DataTypes.TEXT, allowNull: true, field: 'customer_address' },
    stayingPlace: { type: DataTypes.STRING(200), allowNull: true, field: 'staying_place' },
    drivingLicenceNo: { type: DataTypes.STRING(80), allowNull: true, field: 'driving_licence_no' },
    aadhaarNo: { type: DataTypes.STRING(40), allowNull: true, field: 'aadhaar_no' },
    customerSignature: { type: DataTypes.STRING(120), allowNull: true, field: 'customer_signature' },
    declarationAccepted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'declaration_accepted' },
    status: { type: DataTypes.ENUM('Draft', 'Signed', 'Completed'), allowNull: false, defaultValue: 'Signed' },
    createdBy: { type: DataTypes.INTEGER, allowNull: true, field: 'created_by' },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  { tableName: 'agreements' }
);

// 15. rental_rules
const RentalRule = sequelize.define(
  'RentalRule',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, field: 'sort_order' },
    title: { type: DataTypes.STRING(160), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
  },
  { tableName: 'rental_rules' }
);

// 16. business_settings (Company info, location, hours, WhatsApp, website content)
const BusinessSetting = sequelize.define(
  'BusinessSetting',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    companyName: { type: DataTypes.STRING(120), allowNull: false, defaultValue: 'SHIPMAN TOURISM', field: 'company_name' },
    tagline: { type: DataTypes.STRING(200), allowNull: false, defaultValue: 'Bike & Car Rental Specialists in Dindigul', field: 'tagline' },
    location: { type: DataTypes.STRING(200), allowNull: false, defaultValue: 'Sempatti, Dindigul', field: 'location' },
    hubLocation: { type: DataTypes.STRING(200), allowNull: false, defaultValue: 'Sempatti Bus Stand, Dindigul, Tamil Nadu', field: 'hub_location' },
    phone1: { type: DataTypes.STRING(20), allowNull: false, defaultValue: '8608898610', field: 'phone_1' },
    phone2: { type: DataTypes.STRING(20), allowNull: false, defaultValue: '9840775651', field: 'phone_2' },
    whatsappNumber: { type: DataTypes.STRING(20), allowNull: false, defaultValue: '8608898610', field: 'whatsapp_number' },
    email: { type: DataTypes.STRING(160), allowNull: false, defaultValue: 'booking@shipmantourism.com' },
    gstNumber: { type: DataTypes.STRING(40), allowNull: true, defaultValue: '33AAACS0000A1Z5', field: 'gst_number' },
    regNumber: { type: DataTypes.STRING(60), allowNull: true, defaultValue: 'TN-DGL-RENT-2026', field: 'reg_number' },
    shopHours: { type: DataTypes.STRING(100), allowNull: false, defaultValue: '6:00 AM – 8:00 PM', field: 'shop_hours' },
    morningPickup: { type: DataTypes.STRING(100), allowNull: false, defaultValue: '6:00 AM – 9:00 AM', field: 'morning_pickup' },
    eveningPickup: { type: DataTypes.STRING(100), allowNull: false, defaultValue: '6:00 PM – 8:00 PM', field: 'evening_pickup' },
    mapsUrl: { type: DataTypes.STRING(500), allowNull: false, defaultValue: 'https://maps.app.goo.gl/yNBJAsVANm22QScE6', field: 'maps_url' },
    heroTitle: { type: DataTypes.STRING(200), allowNull: false, defaultValue: 'Explore Tamil Nadu on Two & Four Wheels', field: 'hero_title' },
    heroSubtitle: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'Rent well-maintained Bikes, Scooters, and Cars from SHIPMAN TOURISM at Sempatti Bus Stand, Dindigul.' , field: 'hero_subtitle' },
    aboutText: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'SHIPMAN TOURISM is Dindigul’s trusted Bike and Car rental partner, offering transparent daily & weekly packages, clean vehicles, and hassle-free pickup from Sempatti Bus Stand.', field: 'about_text' },
  },
  { tableName: 'business_settings' }
);

// 17. payment_settings
const PaymentSetting = sequelize.define(
  'PaymentSetting',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    upi1Phone: { type: DataTypes.STRING(20), allowNull: false, defaultValue: '8608898610', field: 'upi1_phone' },
    upi1Name: { type: DataTypes.STRING(100), allowNull: false, defaultValue: 'Thiruarutselvan', field: 'upi1_name' },
    upi2Phone: { type: DataTypes.STRING(20), allowNull: false, defaultValue: '9840775651', field: 'upi2_phone' },
    upi2Name: { type: DataTypes.STRING(100), allowNull: false, defaultValue: 'Lavanya', field: 'upi2_name' },
    upiId: { type: DataTypes.STRING(120), allowNull: false, defaultValue: '8608898610@okbizaxis', field: 'upi_id' },
    accountName: { type: DataTypes.STRING(120), allowNull: false, defaultValue: 'SHIPMAN TOURISM', field: 'account_name' },
    qrImageUrl: { type: DataTypes.STRING(500), allowNull: false, defaultValue: '/uploads/qr/default-upi-qr.png', field: 'qr_image_url' },
    instructions: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'Pay ₹1,000 advance per vehicle via Google Pay / UPI QR and upload your payment screenshot.' },
    updatedBy: { type: DataTypes.INTEGER, allowNull: true, field: 'updated_by' },
  },
  { tableName: 'payment_settings' }
);

// 18. youtube_videos
const YoutubeVideo = sequelize.define(
  'YoutubeVideo',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING(180), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    youtubeUrl: { type: DataTypes.STRING(500), allowNull: false, field: 'youtube_url' },
    embedId: { type: DataTypes.STRING(40), allowNull: false, field: 'embed_id' },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, field: 'sort_order' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
  },
  { tableName: 'youtube_videos' }
);

// 19. booking_status_history, notifications, contact_messages
const BookingStatusHistory = sequelize.define(
  'BookingStatusHistory',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    bookingId: { type: DataTypes.INTEGER, allowNull: false, field: 'booking_id' },
    previousStatus: { type: DataTypes.STRING(40), allowNull: true, field: 'previous_status' },
    newStatus: { type: DataTypes.STRING(40), allowNull: false, field: 'new_status' },
    changedBy: { type: DataTypes.INTEGER, allowNull: true, field: 'changed_by' },
    changedByRole: { type: DataTypes.STRING(20), allowNull: true, field: 'changed_by_role' },
    changedByName: { type: DataTypes.STRING(120), allowNull: true, field: 'changed_by_name' },
    note: { type: DataTypes.TEXT, allowNull: true },
  },
  { tableName: 'booking_status_history' }
);

const Notification = sequelize.define(
  'Notification',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    bookingId: { type: DataTypes.INTEGER, allowNull: true, field: 'booking_id' },
    title: { type: DataTypes.STRING(150), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    type: { type: DataTypes.ENUM('booking', 'payment', 'offer', 'system'), allowNull: false, defaultValue: 'system' },
    isRead: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_read' },
  },
  { tableName: 'notifications' }
);

const ContactMessage = sequelize.define(
  'ContactMessage',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    email: { type: DataTypes.STRING(160), allowNull: true },
    subject: { type: DataTypes.STRING(180), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    status: { type: DataTypes.ENUM('New', 'In Progress', 'Resolved'), allowNull: false, defaultValue: 'New' },
    adminReply: { type: DataTypes.TEXT, allowNull: true, field: 'admin_reply' },
  },
  { tableName: 'contact_messages' }
);

// =====================
// Associations
// =====================
User.hasOne(CustomerProfile, { foreignKey: 'user_id', as: 'customerProfile', onDelete: 'CASCADE' });
CustomerProfile.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

VehicleCategory.hasMany(Vehicle, { foreignKey: 'category_id', as: 'vehicles' });
Vehicle.belongsTo(VehicleCategory, { foreignKey: 'category_id', as: 'vehicleCategory' });

Vehicle.hasMany(VehicleImage, { foreignKey: 'vehicle_id', as: 'images', onDelete: 'CASCADE' });
VehicleImage.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' });

Vehicle.hasMany(VehiclePricing, { foreignKey: 'vehicle_id', as: 'pricing', onDelete: 'CASCADE' });
VehiclePricing.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' });

Offer.belongsToMany(Vehicle, { through: OfferVehicle, foreignKey: 'offer_id', otherKey: 'vehicle_id', as: 'vehicles' });
Vehicle.belongsToMany(Offer, { through: OfferVehicle, foreignKey: 'vehicle_id', otherKey: 'offer_id', as: 'offers' });

User.hasMany(Booking, { foreignKey: 'user_id', as: 'bookings' });
Booking.belongsTo(User, { foreignKey: 'user_id', as: 'customer' });

Vehicle.hasMany(Booking, { foreignKey: 'vehicle_id', as: 'bookings' });
Booking.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' });

Offer.hasMany(Booking, { foreignKey: 'offer_id', as: 'bookings' });
Booking.belongsTo(Offer, { foreignKey: 'offer_id', as: 'offer' });

Booking.hasMany(BookingDocument, { foreignKey: 'booking_id', as: 'documents', onDelete: 'CASCADE' });
BookingDocument.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });

Booking.hasMany(Payment, { foreignKey: 'booking_id', as: 'payments', onDelete: 'CASCADE' });
Payment.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });
Payment.belongsTo(User, { foreignKey: 'user_id', as: 'customer' });

Booking.hasMany(Receipt, { foreignKey: 'booking_id', as: 'receipts', onDelete: 'CASCADE' });
Receipt.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });
Payment.hasOne(Receipt, { foreignKey: 'payment_id', as: 'receipt', onDelete: 'CASCADE' });
Receipt.belongsTo(Payment, { foreignKey: 'payment_id', as: 'payment' });
Receipt.belongsTo(User, { foreignKey: 'user_id', as: 'customer' });

Booking.hasOne(Agreement, { foreignKey: 'booking_id', as: 'agreement', onDelete: 'CASCADE' });
Agreement.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });
Agreement.belongsTo(User, { foreignKey: 'user_id', as: 'customer' });

Booking.hasMany(BookingStatusHistory, { foreignKey: 'booking_id', as: 'statusHistory', onDelete: 'CASCADE' });
BookingStatusHistory.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });

User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  sequelize,
  User,
  Admin,
  OtpVerification,
  CustomerProfile,
  VehicleCategory,
  Vehicle,
  VehicleImage,
  VehiclePricing,
  Offer,
  OfferVehicle,
  Booking,
  BookingDocument,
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
};
