const crypto = require('crypto');
const { Op } = require('sequelize');
const env = require('../config/env');
const ApiError = require('../utils/apiError');
const { OtpVerification } = require('../models');

function normalizePhone(countryCode = '+91', mobileNumber = '') {
  const cc = String(countryCode || '+91').trim();
  const digits = String(mobileNumber || '').replace(/\D/g, '');
  const fullPhone = `${cc.startsWith('+') ? cc : `+${cc}`}${digits}`;
  return { countryCode: cc.startsWith('+') ? cc : `+${cc}`, mobileNumber: digits, fullPhone };
}

function hashOtp(fullPhone, otpCode) {
  return crypto
    .createHmac('sha256', env.otp.secret)
    .update(`${fullPhone}:${otpCode}`)
    .digest('hex');
}

function generateSixDigitOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

async function sendSmsViaTwilio(fullPhone, otpCode) {
  if (!env.twilio.enabled) {
    console.log(
      `\n[OTP DEV/TEST MODE] Mobile: ${fullPhone} | 6-Digit OTP: ${otpCode} (Expires in ${env.otp.expiryMinutes} min)\n`
    );
    return { provider: 'dev-console', messageId: `DEV-${Date.now()}` };
  }

  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${env.twilio.accountSid}/Messages.json`;
  const auth = Buffer.from(`${env.twilio.accountSid}:${env.twilio.authToken}`).toString('base64');
  const body = new URLSearchParams({
    To: fullPhone,
    From: env.twilio.fromNumber,
    Body: `Your SHIPMAN TOURISM login OTP is ${otpCode}. Valid for ${env.otp.expiryMinutes} minutes. Do not share this code with anyone.`,
  });

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(502, data?.message || 'Failed to send OTP via SMS gateway.');
  }

  return { provider: 'twilio', messageId: data.sid };
}

async function createAndSendOtp({ countryCode = '+91', mobileNumber, purpose = 'login', ipAddress = null }) {
  const normalized = normalizePhone(countryCode, mobileNumber);

  // Enforce resend cooldown
  const cooldownMs = env.otp.resendCooldownSeconds * 1000;
  const recentOtp = await OtpVerification.findOne({
    where: {
      fullPhone: normalized.fullPhone,
      isUsed: false,
      createdAt: { [Op.gte]: new Date(Date.now() - cooldownMs) },
    },
    order: [['createdAt', 'DESC']],
  });

  if (recentOtp) {
    const elapsedSec = Math.floor((Date.now() - new Date(recentOtp.createdAt).getTime()) / 1000);
    const waitSec = Math.max(1, env.otp.resendCooldownSeconds - elapsedSec);
    throw new ApiError(429, `Please wait ${waitSec} seconds before requesting a new OTP.`);
  }

  // Invalidate any previous unused OTPs for this phone
  await OtpVerification.update(
    { isUsed: true },
    { where: { fullPhone: normalized.fullPhone, isUsed: false } }
  );

  const otpCode = generateSixDigitOtp();
  const otpHash = hashOtp(normalized.fullPhone, otpCode);
  const expiresAt = new Date(Date.now() + env.otp.expiryMinutes * 60 * 1000);

  const smsResult = await sendSmsViaTwilio(normalized.fullPhone, otpCode);

  await OtpVerification.create({
    countryCode: normalized.countryCode,
    mobileNumber: normalized.mobileNumber,
    fullPhone: normalized.fullPhone,
    otpHash,
    purpose,
    expiresAt,
    attempts: 0,
    maxAttempts: env.otp.maxAttempts,
    isUsed: false,
    ipAddress,
    providerMessageId: smsResult.messageId,
  });

  return {
    ...normalized,
    expiresInSeconds: env.otp.expiryMinutes * 60,
    resendCooldownSeconds: env.otp.resendCooldownSeconds,
    smsProvider: smsResult.provider,
    ...(!env.isProd && !env.twilio.enabled ? { devOtp: otpCode } : {}),
  };
}

async function verifyOtpCode({ countryCode = '+91', mobileNumber, otp }) {
  const normalized = normalizePhone(countryCode, mobileNumber);

  const record = await OtpVerification.findOne({
    where: {
      fullPhone: normalized.fullPhone,
      isUsed: false,
    },
    order: [['createdAt', 'DESC']],
  });

  if (!record) {
    throw new ApiError(400, 'No active OTP found for this mobile number. Please request a new OTP.');
  }

  if (record.expiresAt < new Date()) {
    record.isUsed = true;
    await record.save();
    throw new ApiError(400, 'OTP has expired. Please request a new OTP.');
  }

  if (record.attempts >= record.maxAttempts) {
    record.isUsed = true;
    await record.save();
    throw new ApiError(429, 'Maximum OTP verification attempts exceeded. Please request a new OTP.');
  }

  const submittedHash = hashOtp(normalized.fullPhone, String(otp).trim());
  const isMatch = crypto.timingSafeEqual(
    Buffer.from(submittedHash, 'hex'),
    Buffer.from(record.otpHash, 'hex')
  );

  if (!isMatch) {
    record.attempts += 1;
    if (record.attempts >= record.maxAttempts) {
      record.isUsed = true;
    }
    await record.save();
    const remaining = Math.max(0, record.maxAttempts - record.attempts);
    throw new ApiError(
      401,
      remaining > 0
        ? `Invalid OTP. ${remaining} attempt(s) remaining.`
        : 'Invalid OTP. Maximum attempts reached; please request a new OTP.'
    );
  }

  record.isUsed = true;
  record.verifiedAt = new Date();
  await record.save();

  return normalized;
}

module.exports = {
  normalizePhone,
  createAndSendOtp,
  verifyOtpCode,
};
