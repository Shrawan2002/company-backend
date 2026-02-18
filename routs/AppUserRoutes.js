// routes/appUserRoutes.js

const express = require("express");
const router = express.Router();
const appUserController = require("../controllers/AppUserController");

// Create a new AppUser
router.post("/appusers", appUserController.createAppUser);

// Get all AppUsers
router.get("/appusers", appUserController.getAllAppUsers);

// Get an AppUser by ID
router.get("/appusers/:id", appUserController.getAppUserById);

// Update an AppUser by ID
router.put("/appusers/:id", appUserController.updateAppUser);

// Delete an AppUser by ID
router.delete("/appusers/:id", appUserController.deleteAppUser);

module.exports = router;
