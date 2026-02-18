const AdminUser = require('../models/AdminUserModel');
const bcrypt = require('bcrypt');

// Create a new AdminUser
exports.createAdminUser = async (req, res) => {
  try {

    // Extract the password and other fields from the request body
    const { data } = req.body;

    // Hash the password
    //const hashedPassword = await bcrypt.hash(password, 10);

    // Create a new AdminUser instance with the hashed password
    const adminUser = new AdminUser(data);

    // Save the AdminUser to the database
    await adminUser.save();
    res.status(201).json({ success: true, message: 'Admin User created successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get all AdminUsers
exports.getAllAdminUsers = async (req, res) => {
  try {
    const adminUsers = await AdminUser.find();
    res.status(200).json({ data: adminUsers });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get an AdminUser by ID
exports.getAdminUserById = async (req, res) => {
  try {
    const adminUser = await AdminUser.findById(req.params.id);
    if (!adminUser) {
      return res.status(404).json({ message: 'Admin User not found' });
    }
    res.status(200).json({ data: adminUser });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update an AdminUser by ID
exports.updateAdminUserById = async (req, res) => {
  try {
    const updateData = { ...req.body };

    // If password is being updated, hash it
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    // Find and update the AdminUser by ID
    const adminUser = await AdminUser.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!adminUser) {
      return res.status(404).json({ message: 'Admin User not found' });
    }
    res.status(200).json({ message: 'Admin User updated successfully', data: adminUser });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete an AdminUser by ID
exports.deleteAdminUserById = async (req, res) => {
  try {
    const adminUser = await AdminUser.findByIdAndDelete(req.params.id);
    if (!adminUser) {
      return res.status(404).json({ message: 'Admin User not found' });
    }
    res.status(200).json({ message: 'Admin User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.Activation = async (req, res) => {
  try {
    const Validation = await AdminUser.find();
    if (Validation.length === 0) {
      return res.status(206).json({
        Activated: false,
        message: "You Dont Have Licence To Use This Software Or It's Exprired",
      });
    } else {
      return res.status(200).json({
        Activated: true,
        message: "Your Licence Is Active",
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


exports.deleteAllAdminUsers = async (req, res) => {
  try {
    const result = await AdminUser.deleteMany({});
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'No Admin Users found to delete' });
    }
    res.status(200).json({ message: 'All Admin Users deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};



exports.findAnyAdminUser = async (req, res) => {
  try {
    const adminUser = await AdminUser.findOne();
    if (!adminUser) {
      return res.status(404).json({ message: 'No Admin Users found' });
    }
    res.status(200).json(adminUser);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


