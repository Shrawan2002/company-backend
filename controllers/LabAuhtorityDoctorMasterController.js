const LabAuhtorityDoctor = require("../models/LabAuthorityDoctorMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };

  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await LabAuhtorityDoctor.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createlabauthoritydoctormaster = async (req, res) => {
  try {
    const { doctor, status } = req.body; 
    const filePath = req.file;
    if (status === "default") {
      await checkDefaultType();
    }
    if (!doctor) {
      throw new Error("Required field missing.");
    }
    const data = await LabAuhtorityDoctor.create({
      ...req.body,
      signature: filePath ? filePath.filename : "",
      status,
      createdAt: new Date(),
    });
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAlllabauthoritydoctormaster = async (req, res) => {
  try {
    const data = await LabAuhtorityDoctor.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAlllabauthoritydoctormasterDropdown = async (req, res) => {
  try {
    const data = await LabAuhtorityDoctor.find({ status: 'active' }, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updatelabauthoritydoctormaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { doctor, status } = req.body;

    // Check if the doctor is provided
    if (!doctor) {
      throw new Error("Required field missing.");
    }

    // Handle the default status if applicable
    if (status === "default") {
      await checkDefaultType(id);
    }

    // Find the doctor to be updated
    const data = await LabAuhtorityDoctor.findById(id);
    if (!data) {
      return res.status(404).json({ success: false, error: "Doctor not found." });
    }

    // Keep the existing image if no new file is uploaded
    let newImage = data.image;

    // If a new file is uploaded, update the image
    if (req.file) {
      newImage = req.file.filename;
    }

    // Update the doctor data
    const updatedData = await LabAuhtorityDoctor.findByIdAndUpdate(
      id,
      {
        ...req.body,
        image: newImage,
        status: status || "active", // Default to "active" if no status provided
      },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      data: { ...updatedData.toJSON(), ...req.body },
    });
  } catch (err) {
    console.log(err);
    return res.status(400).json({ success: false, error: err.message });
  }
};


exports.cancellabauthoritydoctormaster = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await LabAuhtorityDoctor.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Lab Doctor Authority master");
  }
};


exports.deletelabauthoritydoctormaster = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await LabAuhtorityDoctor.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Lab Doctor Authority master");
  }
};
