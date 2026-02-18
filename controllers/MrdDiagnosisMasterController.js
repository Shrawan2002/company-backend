const MrdDiagnosisMaster = require("../models/MrdDiagnosisMasterModel");

exports.createMrdDiagnosis = async (req, res) => {
  try {
    const { status } = req.body;
    const Diagnosis = await MrdDiagnosisMaster.create({
      ...req.body,
      status,
      createdAt: new Date(),
    });
    return res.status(200).json({
      success: true,
      Diagnosis,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
exports.getAllMrdDiagnosis = async (req, res) => {
  try {
    const { name, limit } = req.query;
    const condition = {};
    if (name) {
      condition["diagnosis"] = { $regex: name, $options: "i" };
    }
    let query = MrdDiagnosisMaster.find(condition);
    query = query.sort({ createdAt: -1 });
    if (limit) {
      query = query.limit(parseInt(limit, 10));
    }
    const diagnosis = await query;
    res.status(200).json({
      success: true,
      data: diagnosis,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updatedMrdDiganosisMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const referral = await MrdDiagnosisMaster.findByIdAndUpdate(id, {
      ...req.body,
      status,
    });
    res
      .status(200)
      .json({ success: true, data: { ...referral.toJSON(), ...req.body } });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelMrdDiagnosis = async (req, res) => {
  try {
    const { id } = req.params;
    const Diagnosis = await MrdDiagnosisMaster.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...Diagnosis.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Cancel Mrd Diagnosis Master");
  }
};

exports.deleteMrdDiagnosisMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const referral = await MrdDiagnosisMaster.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...referral.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Doctor master");
  }
};

exports.getMrdDiagnosisDropdown = async (req, res) => {
  try {
    const data = await MrdDiagnosisMaster.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load Mrd Diagnosis Master list");
  }
};
