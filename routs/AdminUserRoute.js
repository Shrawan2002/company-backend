const express = require("express");
const adminUserController = require('../controllers/AdminUserController');

const router = express.Router();

// Create a new AdminUser
router.post('/adminUsers', adminUserController.createAdminUser);

// Get all AdminUsers
router.get('/adminUsers', adminUserController.getAllAdminUsers);

// Get an AdminUser by ID
router.get('/adminUsers/:id', adminUserController.getAdminUserById);

// Update an AdminUser by ID
router.put('/adminUsers/:id', adminUserController.updateAdminUserById);

// Delete an AdminUser by ID
router.delete('/adminUsers/:id', adminUserController.deleteAdminUserById);
router.post('/activation', adminUserController.Activation);

module.exports = router;
