const jwt = require('jsonwebtoken');
const env = require('../config/env');
const ApiError = require('../utils/apiError');
const { User, Admin, CustomerProfile } = require('../models');

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;
    let token = null;

    if (header && header.startsWith('Bearer ')) {
      token = header.split(' ')[1];
    } else if (req.query && req.query.token) {
      // Allow token via query ONLY for secure document download/preview links
      token = req.query.token;
    }

    if (!token) {
      return next(new ApiError(401, 'Authentication required. Please log in.'));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, env.jwt.secret);
    } catch (err) {
      return next(new ApiError(401, 'Invalid or expired session token. Please log in again.'));
    }

    // Dedicated Admin principal (from `admins` table)
    if (decoded.role === 'admin' && decoded.principalType === 'admin') {
      const admin = await Admin.findByPk(decoded.sub, {
        attributes: { exclude: ['passwordHash'] },
      });
      if (!admin || !admin.isActive) {
        return next(new ApiError(401, 'Admin account not found or deactivated.'));
      }
      const plain = admin.toJSON();
      req.user = {
        ...plain,
        role: 'admin',
        principalType: 'admin',
        adminProfile: {
          designation: plain.designation,
          department: plain.department,
          isSuperAdmin: plain.isSuperAdmin,
        },
      };
      return next();
    }

    // Customer (or legacy user) principal (from `users` table)
    const user = await User.findByPk(decoded.sub, {
      attributes: { exclude: ['passwordHash', 'resetTokenHash', 'resetTokenExpiresAt'] },
      include: [{ model: CustomerProfile, as: 'customerProfile' }],
    });

    if (!user || !user.isActive) {
      return next(new ApiError(401, 'Account not found or deactivated.'));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next();
  }
  return authenticate(req, res, next);
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'Access denied. You do not have permission for this resource.'));
    }
    return next();
  };
}

module.exports = { authenticate, optionalAuth, authorizeRoles };
