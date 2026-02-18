const DiagnosisSubGroup = require("../models/DiagnosisSubGroupModel");


exports.createSubGroup = async (req, res) => {
  try {
    const { diagnosis_group, diagnosis_subgroup, status } = req.body;
   
    const data = await DiagnosisSubGroup.create({
      diagnosis_group,
      diagnosis_subgroup,
      status,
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

exports.getAllDiagnosisSubGroup= async (req, res) => {
  try {
    const data = await DiagnosisSubGroup.find({}, "-__v").populate('diagnosis_group')
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getSubGroupDropdown = async (req, res) => {
  try {
    const data = await DiagnosisSubGroup.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateSubGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, diagnosis_group, diagnosis_subgroup } = req.body;
    const updatedRecord = await DiagnosisSubGroup.findByIdAndUpdate(id, {
      diagnosis_group,
      diagnosis_subgroup,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, diagnosis_group, diagnosis_subgroup, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelSubGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await DiagnosisSubGroup.findByIdAndUpdate(id, {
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

exports.deleteSubGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await DiagnosisSubGroup.findByIdAndUpdate(id, {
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
