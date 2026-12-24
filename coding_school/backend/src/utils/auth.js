const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
};

function setAuthCookie(res, userId) {
  const token = jwt.sign({ sub: userId.toString() }, env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, cookieOptions);
}

function clearAuthCookie(res) {
  const { maxAge, ...clearOptions } = cookieOptions;
  res.clearCookie('token', clearOptions);
}

module.exports = { setAuthCookie, clearAuthCookie };
