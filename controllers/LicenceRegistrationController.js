const LicenceRegistration = require("../models/LicenceRegistrationModel");

// Create a new Licence Registration
exports.createLicenceRegistration = async (req, res) => {
  try {
    const {
      licence_name,
      licence_type,
      licence_email,
      password,
      mobile,
      address,
      city,
      state,
      pin_code,
      admin_name,
      admin_mobile,
      expire_date,
      mac_address_data  // Include mac_address_data in the registration
    } = req.body;

    // Create a new LicenceRegistration document
    const newLicenceRegistration = new LicenceRegistration({
      licence_name,
      licence_type,
      licence_email,
      password,
      mobile,
      address,
      city,
      state,
      pin_code,
      admin_name,
      admin_mobile,
      expire_date,
      mac_address_data  // Store the MAC address here
    });

    // Save the document to the database
    await newLicenceRegistration.save();

    res.status(201).json({
      message: "Licence Registration created successfully",
      data: newLicenceRegistration
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error creating Licence Registration",
      error: error.message
    });
  }
};

// Get all Licence Registrations
exports.getAllLicenceRegistrations = async (req, res) => {
  try {
    const licenceRegistrations = await LicenceRegistration.find();

    if (licenceRegistrations.length === 0) {
      return res.status(404).json({
        message: "No Licence Registrations found"
      });
    }

    res.status(200).json({
      message: "Licence Registrations retrieved successfully",
      data: licenceRegistrations
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error retrieving Licence Registrations",
      error: error.message
    });
  }
};

// Get a single Licence Registration by ID
exports.getLicenceRegistrationById = async (req, res) => {
  try {
    const licenceRegistration = await LicenceRegistration.findById(req.params.id);

    if (!licenceRegistration) {
      return res.status(404).json({
        message: "Licence Registration not found"
      });
    }

    res.status(200).json({
      message: "Licence Registration retrieved successfully",
      data: licenceRegistration
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error retrieving Licence Registration",
      error: error.message
    });
  }
};

// Update Licence Registration by ID
exports.updateLicenceRegistration = async (req, res) => {
  try {
    const updatedLicenceRegistration = await LicenceRegistration.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }  // Returns the updated document
    );

    if (!updatedLicenceRegistration) {
      return res.status(404).json({
        message: "Licence Registration not found"
      });
    }

    res.status(200).json({
      message: "Licence Registration updated successfully",
      data: updatedLicenceRegistration
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error updating Licence Registration",
      error: error.message
    });
  }
};

// Delete Licence Registration by ID
exports.deleteLicenceRegistration = async (req, res) => {
  try {
    const deletedLicenceRegistration = await LicenceRegistration.findByIdAndDelete(req.params.id);

    if (!deletedLicenceRegistration) {
      return res.status(404).json({
        message: "Licence Registration not found"
      });
    }

    res.status(200).json({
      message: "Licence Registration deleted successfully"
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error deleting Licence Registration",
      error: error.message
    });
  }
};
