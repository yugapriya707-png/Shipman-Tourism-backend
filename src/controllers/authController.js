const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const ApiError = require('../utils/apiError');
const { asyncHandler, sanitizeUser } = require('../utils/helpers');
const { User, Admin, CustomerProfile, AdminProfile, Notification } = require('../models');
const { sendPasswordResetEmail } = require('../services/emailService');
const { createAndSendOtp, verifyOtpCode } = require('../services/otpService');

function signAccessToken(principal, principalType = 'customer') {
  return jwt.sign(
    {
      sub: principal.id,
      role: principalType === 'admin' ? 'admin' : principal.role || 'customer',
      principalType,
      email: principal.email || null,
      phone: principal.phone || null,
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

// POST /api/auth/send-otp (User Mobile OTP Login / Auto-Registration)
const sendOtp = asyncHandler(async (req, res) => {
  const { countryCode = '+91', mobileNumber } = req.body;
  const result = await createAndSendOtp({
    countryCode,
    mobileNumber,
    purpose: 'login',
    ipAddress: req.ip,
  });

  const existingUser = await User.findOne({
    where: { phone: result.mobileNumber, role: 'customer' },
    attributes: ['id', 'fullName', 'isActive'],
  });

  if (existingUser && !existingUser.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact Shipman Tourism.');
  }

  res.json({
    success: true,
    message: `A 6-digit OTP has been sent to ${result.fullPhone}.`,
    data: {
      countryCode: result.countryCode,
      mobileNumber: result.mobileNumber,
      fullPhone: result.fullPhone,
      isNewUser: !existingUser,
      expiresInSeconds: result.expiresInSeconds,
      resendCooldownSeconds: result.resendCooldownSeconds,
      smsProvider: result.smsProvider,
      ...(result.devOtp ? { devOtp: result.devOtp } : {}),
    },
  });
});

// POST /api/auth/verify-otp (Verifies OTP & logs in or auto-registers user)
const verifyOtp = asyncHandler(async (req, res) => {
  const { countryCode = '+91', mobileNumber, otp, fullName } = req.body;
  const normalized = await verifyOtpCode({ countryCode, mobileNumber, otp });

  let user = await User.findOne({
    where: { phone: normalized.mobileNumber },
    include: [{ model: CustomerProfile, as: 'customerProfile' }],
  });

  let isNewUser = false;

  if (!user) {
    isNewUser = true;
    const cleanName = fullName?.trim() || `Traveller ${normalized.mobileNumber.slice(-4)}`;
    user = await User.create({
      fullName: cleanName,
      countryCode: normalized.countryCode,
      phone: normalized.mobileNumber,
      mobileVerified: true,
      email: null,
      passwordHash: null,
      role: 'customer',
      isActive: true,
      lastLoginAt: new Date(),
    });

    await CustomerProfile.create({
      userId: user.id,
      city: 'Dindigul',
      state: 'Tamil Nadu',
    });

    await Notification.create({
      userId: user.id,
      title: 'Welcome to SHIPMAN TOURISM!',
      message:
        'Your account was automatically created via Mobile OTP. Browse our tourist bus fleet from Sempatti Bus Stand, Dindigul.',
      type: 'system',
    });
  } else {
    if (!user.isActive) {
      throw new ApiError(403, 'Your account has been deactivated. Please contact Shipman Tourism.');
    }
    if (user.role === 'admin') {
      throw new ApiError(403, 'Administrators must log in using Email & Password in the Admin tab.');
    }
    user.countryCode = normalized.countryCode;
    user.mobileVerified = true;
    user.lastLoginAt = new Date();
    if (fullName?.trim() && (!user.fullName || user.fullName.startsWith('Traveller '))) {
      user.fullName = fullName.trim();
    }
    await user.save();
  }

  const fullUser = await User.findByPk(user.id, {
    attributes: { exclude: ['passwordHash', 'resetTokenHash', 'resetTokenExpiresAt'] },
    include: [{ model: CustomerProfile, as: 'customerProfile' }],
  });

  const token = signAccessToken(fullUser, 'customer');

  res.json({
    success: true,
    message: isNewUser
      ? 'Account created & logged in successfully!'
      : 'OTP verified. Welcome back!',
    data: {
      token,
      isNewUser,
      user: sanitizeUser(fullUser),
    },
  });
});

// POST /api/auth/admin-login (Exclusive Admin Email + Password authentication)
const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();

  const admin = await Admin.findOne({ where: { email: normalizedEmail } });
  if (!admin) {
    throw new ApiError(401, 'Invalid administrator email or password.');
  }

  if (!admin.isActive) {
    throw new ApiError(403, 'Administrator account is deactivated.');
  }

  const isMatch = await bcrypt.compare(password, admin.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid administrator email or password.');
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signAccessToken(admin, 'admin');
  const plainAdmin = sanitizeUser(admin);

  res.json({
    success: true,
    message: 'Admin login successful.',
    data: {
      token,
      user: {
        ...plainAdmin,
        role: 'admin',
        principalType: 'admin',
        adminProfile: {
          designation: plainAdmin.designation,
          department: plainAdmin.department,
          isSuperAdmin: plainAdmin.isSuperAdmin,
        },
      },
    },
  });
});

// POST /api/auth/register (Legacy email/password registration preserved)
const register = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password, address, city, state, pincode } = req.body;

  const existingEmail = await User.findOne({ where: { email: email.toLowerCase() } });
  if (existingEmail) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }
  const existingPhone = await User.findOne({ where: { phone } });
  if (existingPhone) {
    throw new ApiError(409, 'An account with this mobile number already exists. Please log in with OTP.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    fullName,
    email: email.toLowerCase(),
    countryCode: '+91',
    phone,
    mobileVerified: false,
    passwordHash,
    role: 'customer',
    isActive: true,
    lastLoginAt: new Date(),
  });

  await CustomerProfile.create({
    userId: user.id,
    address: address || null,
    city: city || 'Dindigul',
    state: state || 'Tamil Nadu',
    pincode: pincode || null,
  });

  await Notification.create({
    userId: user.id,
    title: 'Welcome to SHIPMAN TOURISM!',
    message:
      'Your customer account is ready. Browse our fleet of AC Seater, Sleeper, Luxury Tourist, and Mini Buses from Sempatti Bus Stand, Dindigul.',
    type: 'system',
  });

  const fullUser = await User.findByPk(user.id, {
    attributes: { exclude: ['passwordHash', 'resetTokenHash', 'resetTokenExpiresAt'] },
    include: [{ model: CustomerProfile, as: 'customerProfile' }],
  });

  const token = signAccessToken(user, 'customer');

  res.status(201).json({
    success: true,
    message: 'Registration successful! Welcome to Shipman Tourism.',
    data: { token, user: sanitizeUser(fullUser) },
  });
});

// POST /api/auth/login (Preserved; routes admin portal to admins table)
const login = asyncHandler(async (req, res) => {
  const { email, password, portal } = req.body;

  if (portal === 'admin') {
    return adminLogin(req, res);
  }

  const user = await User.findOne({
    where: { email: email.toLowerCase() },
    include: [
      { model: CustomerProfile, as: 'customerProfile' },
      { model: AdminProfile, as: 'adminProfile' },
    ],
  });

  if (!user || !user.passwordHash) {
    throw new ApiError(401, 'Invalid email or password. Customers can log in via Mobile OTP.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact Shipman Tourism.');
  }

  if (portal === 'customer' && user.role === 'admin') {
    throw new ApiError(403, 'Please use the Admin Login tab.');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAccessToken(user, user.role === 'admin' ? 'admin' : 'customer');

  res.json({
    success: true,
    message: 'Login successful.',
    data: { token, user: sanitizeUser(user) },
  });
});

// POST /api/auth/logout
const logout = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  if (req.user.role === 'admin' && req.user.principalType === 'admin') {
    return res.json({
      success: true,
      data: { user: sanitizeUser(req.user), notifications: [] },
    });
  }

  const notifications = await Notification.findAll({
    where: { userId: req.user.id },
    order: [['createdAt', 'DESC']],
    limit: 10,
  });
  return res.json({
    success: true,
    data: { user: sanitizeUser(req.user), notifications },
  });
});

// PUT /api/auth/profile
const updateProfile = asyncHandler(async (req, res) => {
  if (req.user.role === 'admin' && req.user.principalType === 'admin') {
    const admin = await Admin.findByPk(req.user.id);
    if (req.body.fullName) admin.fullName = req.body.fullName;
    if (req.body.phone) admin.phone = req.body.phone;
    await admin.save();
    return res.json({
      success: true,
      message: 'Admin profile updated.',
      data: { user: { ...sanitizeUser(admin), role: 'admin', principalType: 'admin' } },
    });
  }

  const { fullName, email, phone, address, city, state, pincode, emergencyContact, drivingLicenceNo, dateOfBirth } =
    req.body;

  const user = await User.findByPk(req.user.id);
  if (fullName) user.fullName = fullName;
  if (email !== undefined && email !== user.email) {
    if (email) {
      const exists = await User.findOne({ where: { email: email.toLowerCase() } });
      if (exists && exists.id !== user.id) {
        throw new ApiError(409, 'This email is already associated with another account.');
      }
      user.email = email.toLowerCase();
    }
  }
  if (phone && phone !== user.phone) {
    const existsPhone = await User.findOne({ where: { phone } });
    if (existsPhone && existsPhone.id !== user.id) {
      throw new ApiError(409, 'This mobile number is already registered.');
    }
    user.phone = phone;
  }
  await user.save();

  if (user.role === 'customer') {
    const [profile] = await CustomerProfile.findOrCreate({
      where: { userId: user.id },
      defaults: { userId: user.id },
    });
    if (address !== undefined) profile.address = address;
    if (city !== undefined) profile.city = city;
    if (state !== undefined) profile.state = state;
    if (pincode !== undefined) profile.pincode = pincode;
    if (emergencyContact !== undefined) profile.emergencyContact = emergencyContact;
    if (drivingLicenceNo !== undefined) profile.drivingLicenceNo = drivingLicenceNo;
    if (dateOfBirth !== undefined) profile.dateOfBirth = dateOfBirth || null;
    await profile.save();
  }

  const updated = await User.findByPk(user.id, {
    attributes: { exclude: ['passwordHash', 'resetTokenHash', 'resetTokenExpiresAt'] },
    include: [{ model: CustomerProfile, as: 'customerProfile' }],
  });

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: sanitizeUser(updated) },
  });
});

// POST /api/auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ where: { email: email.toLowerCase() } });

  if (!user) {
    return res.json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetTokenHash = tokenHash;
  user.resetTokenExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  const resetLink = `${env.clientUrl}/reset-password?token=${rawToken}`;
  await sendPasswordResetEmail(user, resetLink);

  return res.json({
    success: true,
    message: 'If an account with that email exists, a password reset link has been sent.',
    ...(!env.isProd && !env.smtp.enabled ? { devResetLink: resetLink, devResetToken: rawToken } : {}),
  });
});

// POST /api/auth/reset-password
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({ where: { resetTokenHash: tokenHash } });
  if (!user || !user.resetTokenExpiresAt || user.resetTokenExpiresAt < new Date()) {
    throw new ApiError(400, 'Password reset link is invalid or has expired.');
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetTokenHash = null;
  user.resetTokenExpiresAt = null;
  await user.save();

  res.json({
    success: true,
    message: 'Password reset successful. You can now log in with your new password.',
  });
});

// PUT /api/auth/notifications/:id/read
const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!notification) throw new ApiError(404, 'Notification not found.');
  notification.isRead = true;
  await notification.save();
  res.json({ success: true, data: notification });
});

module.exports = {
  sendOtp,
  verifyOtp,
  adminLogin,
  register,
  login,
  logout,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
  markNotificationRead,
};
