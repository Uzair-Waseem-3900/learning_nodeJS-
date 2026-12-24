const mongoose = require('mongoose');
const app = require('./src/app');
const connectDB = require('./src/db/db');
const { env } = require('./src/config/env');

async function startServer() {
  await connectDB();

  const server = app.listen(env.PORT, () => {
    console.log(`API listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received; closing server.`);

    server.close(async (error) => {
      if (error) {
        console.error('Failed to close the HTTP server cleanly:', error);
        process.exitCode = 1;
      }
      await mongoose.disconnect();
      process.exit();
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((error) => {
  console.error('Failed to start the API:', error);
  process.exitCode = 1;
});
