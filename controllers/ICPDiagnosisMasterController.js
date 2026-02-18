const ICPDiagnosisMaster = require("../models/ICPDiagnosisMasterModel");

exports.createICPDiagnosis = async (req, res) => {
  try {
    const { status } = req.body;
    const Diagnosis = await ICPDiagnosisMaster.create({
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
exports.getAllICPDiagnosis = async (req, res) => {
  try {
    const { name, limit } = req.query;
    const condition = {};

    if (name) {
      condition["description"] = { $regex: name, $options: "i" };
    }

    let query = ICPDiagnosisMaster.find(condition);
    query = query.sort({ createdAt: -1 });

    // Handle dynamic limit
    if (limit) {
      query = query.limit(parseInt(limit, 10));
    }

    const diagnosis = await query
      .populate("icp_group")
      .populate("icp_subgroup");

    res.status(200).json({
      success: true,
      data: diagnosis,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updatedICPDiganosisMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const referral = await ICPDiagnosisMaster.findByIdAndUpdate(id, {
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

exports.cancelICPDiagnosis = async (req, res) => {
  try {
    const { id } = req.params;
    const Diagnosis = await ICPDiagnosisMaster.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...Diagnosis.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Cancel ICP Diagnosis Master");
  }
};

exports.deleteICPDiagnosisMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const referral = await ICPDiagnosisMaster.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...referral.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete ICP Diagnosis Master");
  }
};

exports.getICPDiagnosisDropdown = async (req, res) => {
  try {
    const data = await ICPDiagnosisMaster.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load ICP Diagnosis Master list");
  }
};
