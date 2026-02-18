// controllers/RoleController.js

const Role = require("../models/RoleMasterModel");

// Get all Roles
exports.getRoles = async (req, res) => {
  try {
    const Roles = await Role.find();
    res.status(200).json({ success: true, data: Roles });
  } catch (error) {
    res.status(500).json({ message: "Error fetching Roles", error });
  }
};

// Get a Role by ID
exports.getRoleById = async (req, res) => {
  try {
    const data = await Role.findById(req.params.id);
    if (!data) {
      return res.status(404).json({ message: "Role not found" });
    }
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: "Error fetching Role", error });
  }
};

// Create a new Role
exports.createRole = async (req, res) => {
  try {
    const { role, permissions } = req.body;
    const newRole = new Role({ role, permissions });
    await newRole.save();
    res.status(201).json({ success: true, data: newRole });
  } catch (error) {
    res.status(500).json({ message: "Error creating Role", error });
  }
};

// Update a Role's role and permissions
exports.updateRole = async (req, res) => {
  try {
    const { role, permissions } = req.body;
    const data = await Role.findByIdAndUpdate(
      req.params.id,
      { role, permissions },
      { new: true }
    );
    if (!data) {
      return res.status(404).json({ message: "Role not found" });
    }
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error updating Role", error });
  }
};

// Delete a Role
exports.deleteRole = async (req, res) => {
  try {
    const data = await Role.findByIdAndDelete(req.params.id);
    if (!data) {
      return res.status(404).json({ message: "Role not found" });
    }
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({ message: "Error deleting Role", error });
  }
};
