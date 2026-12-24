const bcrypt = require('bcryptjs');
const User = require('../models/user.model');
const { env } = require('../config/env');
const { AppError } = require('../utils/app-error');
const { asyncHandler } = require('../utils/async-handler');
const { clearAuthCookie, setAuthCookie } = require('../utils/auth');

const register = asyncHandler(async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = req.body.password;

  if (name.length < 2 || name.length > 60) {
    throw new AppError('Name must be between 2 and 60 characters.', 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw new AppError('Enter a valid email address.', 400);
  }
  const isLocalTestPassword = env.NODE_ENV === 'development' && password === '123';
  if (
    typeof password !== 'string'
    || (password.length < 8 && !isLocalTestPassword)
    || password.length > 72
    || Buffer.byteLength(password, 'utf8') > 72
  ) {
    throw new AppError('Password must be at least 8 characters and no more than 72 UTF-8 bytes.', 400);
  }

  const existingUser = await User.exists({ email });
  if (existingUser) {
    throw new AppError('An account with that email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });
  setAuthCookie(res, user._id);

  return res.status(201).json({
    user: { id: user._id, name: user.name, email: user.email },
  });
});

const login = asyncHandler(async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = req.body.password;

  if (!email || typeof password !== 'string') {
    throw new AppError('Email and password are required.', 400);
  }

  const user = await User.findOne({ email }).select('+passwordHash');
  const validPassword = user && await bcrypt.compare(password, user.passwordHash);

  if (!validPassword) {
    throw new AppError('Email or password is incorrect.', 401);
  }

  setAuthCookie(res, user._id);
  return res.status(200).json({
    user: { id: user._id, name: user.name, email: user.email },
  });
});

const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({ message: 'You have been signed out.' });
});

const currentUser = asyncHandler(async (req, res) => res.status(200).json({
  user: { id: req.user._id, name: req.user.name, email: req.user.email },
}));

module.exports = { register, login, logout, currentUser };
