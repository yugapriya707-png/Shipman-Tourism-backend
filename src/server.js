const app = require('./app');
const env = require('./config/env');
const { sequelize } = require('./models');
const { seedDatabase } = require('./database/seed');

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log(`[DB] Connected successfully using dialect: ${env.db.dialect}`);

    if (env.db.autoSync) {
      await sequelize.sync();
      console.log('[DB] Schema synchronized.');
    }

    // Auto-seed initial fleet/offers/admin on a fresh database
    await seedDatabase({ onlyIfEmpty: true });

    app.listen(env.port, () => {
      console.log('====================================================');
      console.log(` SHIPMAN TOURISM API running on http://localhost:${env.port}`);
      console.log(` Environment : ${env.nodeEnv}`);
      console.log(` DB Dialect  : ${env.db.dialect}`);
      console.log(` Razorpay    : ${env.razorpay.enabled ? 'LIVE/KEYED' : 'TEST MODE (no keys)'}`);
      console.log(` Cloudinary  : ${env.cloudinary.enabled ? 'ENABLED' : 'Local /uploads/buses fallback'}`);
      console.log('====================================================');
    });
  } catch (err) {
    console.error('[STARTUP ERROR]', err);
    process.exit(1);
  }
}

startServer();
