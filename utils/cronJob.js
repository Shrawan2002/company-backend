const cron = require('node-cron');
const adminUserService = require('../service/adminUserService');

// Schedule task to run every hour
cron.schedule('0 * * * *', () => {
  // console.log('Running cron job to verify admin status...');
  adminUserService.verifyEnabledStatusAndDelete();
});
