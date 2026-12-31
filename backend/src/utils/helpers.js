const crypto = require('crypto');

function generateBookingCode() {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SM-${datePart}-${rand}`;
}

function generateReceiptNumber() {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `RCPT-${ts}-${rand}`;
}

function calculateRentalDays(journeyDate, returnDate) {
  const start = new Date(`${journeyDate}T00:00:00Z`);
  const end = new Date(`${returnDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 0;
  }
  const diffMs = end.getTime() - start.getTime();
  if (diffMs < 0) return 0;
  // Inclusive calendar days: same-day rental = 1 day, next-day return = 2 days, etc.
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

function parsePagination(query = {}, defaultLimit = 10, maxLimit = 100) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

function buildMeta(total, page, limit) {
  return {
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

function slugify(str = '') {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function sanitizeUser(user) {
  if (!user) return null;
  const plain = typeof user.toJSON === 'function' ? user.toJSON() : { ...user };
  delete plain.passwordHash;
  delete plain.password_hash;
  delete plain.resetTokenHash;
  delete plain.reset_token_hash;
  delete plain.resetTokenExpiresAt;
  delete plain.reset_token_expires_at;
  return plain;
}

module.exports = {
  generateBookingCode,
  generateReceiptNumber,
  calculateRentalDays,
  parsePagination,
  buildMeta,
  slugify,
  asyncHandler,
  sanitizeUser,
};
