const MedicalEmergency = require("../models/MedicalEmergencyModel");

exports.createMedicalEmergency = async (req, res) => {
  try {
    const { emergency } = req.body;

    const data = await MedicalEmergency.create({
      emergency,
      createdAt: new Date(),
    });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllMedicalEmergency = async (req, res) => {
  try {
    const data = await MedicalEmergency.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getMedicalEmergencyDropdown = async (req, res) => {
  try {
    const data = await MedicalEmergency.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateMedicalEmergency = async (req, res) => {
  try {
    const { id } = req.params;
    const { emergency } = req.body;
    const updatedRecord = await MedicalEmergency.findByIdAndUpdate(id, {
      emergency,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, emergency, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deleteMedicalEmergency = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await MedicalEmergency.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...deleteRecord, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
