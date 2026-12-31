const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',

  db: {
    dialect: (
      process.env.DB_DIALECT ||
      (process.env.DATABASE_URL || process.env.DB_HOST ? 'postgres' : 'sqlite')
    ).toLowerCase(),
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 5432,
    name: process.env.DB_NAME || 'shipman_tourism',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    sqliteStorage: process.env.SQLITE_STORAGE || './src/database/shipman_tourism.sqlite',
    autoSync: process.env.DB_AUTO_SYNC !== 'false',
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'dev_insecure_change_me_shipman_tourism_jwt',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    resetSecret: process.env.JWT_RESET_SECRET || 'dev_insecure_change_me_shipman_reset',
    resetExpiresIn: process.env.JWT_RESET_EXPIRES_IN || '30m',
  },

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    enabled: Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    ),
  },

  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    enabled: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
  },

  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'SHIPMAN TOURISM <noreply@shipmantourism.com>',
    enabled: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
  },

  otp: {
    secret: process.env.OTP_SECRET || process.env.JWT_SECRET || 'dev_insecure_change_me_otp_hmac_secret',
    expiryMinutes: Number(process.env.OTP_EXPIRY_MINUTES) || 5,
    resendCooldownSeconds: Number(process.env.OTP_RESEND_COOLDOWN_SECONDS) || 30,
    maxAttempts: Number(process.env.OTP_MAX_ATTEMPTS) || 5,
  },

  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID || '',
    authToken: process.env.TWILIO_AUTH_TOKEN || '',
    fromNumber: process.env.TWILIO_FROM_NUMBER || '',
    enabled: Boolean(
      process.env.TWILIO_ACCOUNT_SID &&
        process.env.TWILIO_AUTH_TOKEN &&
        process.env.TWILIO_FROM_NUMBER
    ),
  },

  pricing: {
    defaultTaxRatePercent: Number(process.env.DEFAULT_TAX_RATE_PERCENT) || 5,
    defaultDriverAllowancePerDay: Number(process.env.DEFAULT_DRIVER_ALLOWANCE_PER_DAY) || 500,
    defaultBaseIncludedKmPerDay: Number(process.env.DEFAULT_INCLUDED_KM_PER_DAY) || 250,
  },

  adminSeed: {
    name: process.env.ADMIN_NAME || 'Shipman Admin',
    email: process.env.ADMIN_EMAIL || 'admin@shipmantourism.com',
    phone: process.env.ADMIN_PHONE || '8608898610',
    password: process.env.ADMIN_PASSWORD || 'Admin@Shipman2026',
  },
};

module.exports = env;
