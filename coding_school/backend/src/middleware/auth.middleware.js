const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { env } = require('../config/env');
const { AppError } = require('../utils/app-error');

async function requireAuth(req, res, next) {
  const token = req.cookies.token;

  if (!token) {
    return next(new AppError('Please sign in to continue.', 401));
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('_id name email');

    if (!user) {
      return next(new AppError('Your session is no longer valid. Please sign in again.', 401));
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return next(new AppError('Your session has expired. Please sign in again.', 401));
    }

    return next(error);
  }
}

function requireTrustedOrigin(req, res, next) {
  const origin = req.get('origin');
  const allowedOrigins = env.FRONTEND_URL.split(',').map((value) => value.trim());

  if (origin && !allowedOrigins.includes(origin)) {
    return next(new AppError('Request origin is not allowed.', 403));
  }

  return next();
}

module.exports = { requireAuth, requireTrustedOrigin };
