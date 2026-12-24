const express = require('express');
const { login, logout, register, currentUser } = require('../controllers/auth.controller');
const { requireAuth, requireTrustedOrigin } = require('../middleware/auth.middleware');
const { rateLimit } = require('express-rate-limit');

const router = express.Router();
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many sign-in attempts. Please try again later.' },
});

router.post('/register', requireTrustedOrigin, authRateLimit, register);
router.post('/login', requireTrustedOrigin, authRateLimit, login);
router.post('/logout', requireTrustedOrigin, logout);
router.get('/me', requireAuth, currentUser);

module.exports = router;
