const LabDiagnosis = require("../models/DiagnosisModel");

exports.creatediagnosis = async (req, res) => {
  try {
    const { diagnosis } = req.body;

    const data = await LabDiagnosis.create({
      diagnosis,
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

exports.getAlldiagnosis = async (req, res) => {
  try {
    const data = await LabDiagnosis.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getdiagnosisdropdown = async (req, res) => {
  try {
    const data = await LabDiagnosis.find(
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

exports.updatediagnosis = async (req, res) => {
  try {
    const { id } = req.params;
    const { diagnosis } = req.body;
    const updatedRecord = await LabDiagnosis.findByIdAndUpdate(id, {
      diagnosis,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, diagnosis, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deletediagnosis = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await LabDiagnosis.findByIdAndUpdate(id, {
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
