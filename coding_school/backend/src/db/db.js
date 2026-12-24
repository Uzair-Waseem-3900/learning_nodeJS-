const mongoose = require('mongoose');
const { env } = require('../config/env');

async function connectDB() {
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });
  console.log('Connected to MongoDB');
}

module.exports = connectDB;