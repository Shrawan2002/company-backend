const DiagnosisGroupMaster = require("../models/DiagnosisGroupMasterModel");



exports.createDianosisGroup = async (req, res) => {
  try {
    const { diagnosis_group, status } = req.body;
    const data = await DiagnosisGroupMaster.create({ diagnosis_group, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllDiagnosisGroup = async (req, res) => {
  try {
    const data = await DiagnosisGroupMaster.find(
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

exports.getDiagnosisGroupdropdown = async (req, res) => {
  try {
    const data = await DiagnosisGroupMaster.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateDiagnosisGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { diagnosis_group, status } = req.body;

    const updatedRecord = await DiagnosisGroupMaster.findByIdAndUpdate(id, { diagnosis_group, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, diagnosis_group, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelDiagnsosisGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await DiagnosisGroupMaster.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...cancelRecord, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deleteDiagnosisGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await DiagnosisGroupMaster.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...deleteRecord, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
