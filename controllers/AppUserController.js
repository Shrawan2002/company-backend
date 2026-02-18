// controllers/appUserController.js

const AppUser = require("../models/AppUserModal");

// Create a new AppUser
exports.createAppUser = async (req, res) => {
  try {
    const newUser = new AppUser(req.body);
    await newUser.save();
    res.status(201).json({ message: "AppUser created successfully", newUser });
  } catch (err) {
    res.status(400).json({ message: "Error creating AppUser", error: err.message });
  }
};

// Get all AppUsers
exports.getAllAppUsers = async (req, res) => {
  try {
    const appUsers = await AppUser.find();
    res.status(200).json(appUsers);
  } catch (err) {
    res.status(500).json({ message: "Error fetching AppUsers", error: err.message });
  }
};

// Get AppUser by ID
exports.getAppUserById = async (req, res) => {
  try {
    const appUser = await AppUser.findById(req.params.id);
    if (!appUser) {
      return res.status(404).json({ message: "AppUser not found" });
    }
    res.status(200).json(appUser);
  } catch (err) {
    res.status(500).json({ message: "Error fetching AppUser", error: err.message });
  }
};

// Update AppUser by ID
exports.updateAppUser = async (req, res) => {
  try {
    const updatedUser = await AppUser.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedUser) {
      return res.status(404).json({ message: "AppUser not found" });
    }
    res.status(200).json({ message: "AppUser updated successfully", updatedUser });
  } catch (err) {
    res.status(400).json({ message: "Error updating AppUser", error: err.message });
  }
};

// Delete AppUser by ID
exports.deleteAppUser = async (req, res) => {
  try {
    const deletedUser = await AppUser.findByIdAndDelete(req.params.id);
    if (!deletedUser) {
      return res.status(404).json({ message: "AppUser not found" });
    }
    res.status(200).json({ message: "AppUser deleted successfully", deletedUser });
  } catch (err) {
    res.status(500).json({ message: "Error deleting AppUser", error: err.message });
  }
};
