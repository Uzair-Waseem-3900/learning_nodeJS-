const cookieParser = require('cookie-parser');
const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const { rateLimit } = require('express-rate-limit');
const { env } = require('./config/env');
const authRoutes = require('./routes/auth.routes');
const noteRoutes = require('./routes/note.routes');
const { errorHandler } = require('./middleware/error.middleware');
const { notFound } = require('./middleware/not-found.middleware');
const { AppError } = require('./utils/app-error');

const app = express();
const allowedOrigins = env.FRONTEND_URL.split(',').map((origin) => origin.trim());

if (env.TRUST_PROXY) {
  app.set('trust proxy', 1);
}

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new AppError('Origin is not allowed by CORS.', 403));
  },
  credentials: true,
}));
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 150,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
}));

app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
