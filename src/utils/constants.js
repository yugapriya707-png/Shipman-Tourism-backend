const COMPANY_DETAILS = {
  name: 'SHIPMAN TOURISM',
  tagline: 'Bike & Car Rental Specialists in Dindigul',
  location: 'Sempatti, Dindigul',
  hubLocation: 'Sempatti Bus Stand, Dindigul, Tamil Nadu',
  phones: ['8608898610', '9840775651'],
  whatsappNumber: '8608898610',
  email: 'booking@shipmantourism.com',
  mapsUrl: 'https://maps.app.goo.gl/yNBJAsVANm22QScE6',
  shopTimings: '6:00 AM – 8:00 PM',
  pickupMorning: '6:00 AM – 9:00 AM',
  pickupEvening: '6:00 PM – 8:00 PM',
};

const PAYMENT_RULES = {
  ADVANCE_PER_VEHICLE: 1000,
  BIKE_SECURITY_DEPOSIT: 2000,
  CAR_SECURITY_DEPOSIT: 5000,
  ADDITIONAL_DEPOSIT: 5000,
  EXTRA_HELMET_PER_DAY: 50,
  BIKE_KM_LIMIT_PER_DAY: 200,
  CAR_KM_LIMIT_PER_DAY: 300,
  EXTRA_KM_CHARGE: 5,
  BIKE_EXTRA_HOUR_CHARGE: 200,
  CAR_EXTRA_HOUR_CHARGE: 300,
  ADVANCE_NON_REFUNDABLE: true,
  MIN_DRIVER_AGE: 21,
};

const BOOKING_STATUSES = [
  'Pending',
  'Confirmed',
  'Payment Pending',
  'Payment Submitted',
  'Approved',
  'Rejected',
  'Cancelled',
  'Completed',
];

const PAYMENT_STATUSES = [
  'Payment Pending',
  'Payment Submitted',
  'Payment Approved',
  'Payment Rejected',
  'Advance Paid',
  'Fully Paid',
  'Refunded',
];

const DOCUMENT_TYPES = {
  DL_FRONT: 'driving_licence_front',
  DL_BACK: 'driving_licence_back',
  AADHAAR: 'aadhaar_card',
};

module.exports = {
  COMPANY_DETAILS,
  PAYMENT_RULES,
  BOOKING_STATUSES,
  PAYMENT_STATUSES,
  DOCUMENT_TYPES,
};
