const AdmissionType = require("../models/AdmissionTypeMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await AdmissionType.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createadmissiontype = async (req, res) => {
  try {
    const { admission_type, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await AdmissionType.create({ admission_type, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllAdmissionType = async (req, res) => {
  try {
    const data = await AdmissionType.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAdmissionTypeDropdown = async (req, res) => {
  try {
    const data = await AdmissionType.find(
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

exports.updateAdmissionType = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, admission_type } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await AdmissionType.findByIdAndUpdate(id, { admission_type, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, admission_type, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelAdmissionType = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await AdmissionType.findByIdAndUpdate(id, {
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

exports.deleteAdmissionType = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await AdmissionType.findByIdAndUpdate(id, {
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
