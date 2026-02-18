const AdminUser = require('../models/AdminUserModel');
const axios = require('axios'); // To make HTTP requests
const bcrypt = require('bcrypt');

// Fetch one admin user's email
exports.findAnyAdminUser = async () => {
  try {
    const adminUser = await AdminUser.findOne();
    if (!adminUser) {
      throw new Error('No Admin Users found');
    }
    return adminUser.emailOfOrg; 
  } catch (error) {
    throw new Error(error.message);
  }
};

// Verify if Admin User is enabled and delete all data if not enabled
exports.verifyEnabledStatusAndDelete = async () => {
  try {
    // Get the email dynamically from the findAnyAdminUser method
    const email = await exports.findAnyAdminUser();

    // Make a request to another server to verify the status of the admin user
    const response = await axios.post('https://hms-admin-panel.vercel.app/api/verify-enabled', {
      email: email, // Use the fetched email here
    });

    if (response.data.isEnabled === false) {
      // If the user is not enabled, delete all admin users
     // console.log("Admin user is not enabled. Deleting all Admin users...");
      await AdminUser.deleteMany({});
     // console.log("All Admin Users deleted successfully.");
    } else {
      //console.log("Admin user is enabled. No action required.");
    }
  } catch (error) {
   // console.error("Error verifying enabled status:", error.message);
  }
};

