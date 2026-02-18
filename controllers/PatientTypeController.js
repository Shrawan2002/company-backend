const PATIENTType = require("../models/PatientTypeModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await PATIENTType.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createpatienttype = async (req, res) => {
  try {
    const { type } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await PATIENTType.create({
      type,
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

exports.getAllPatientTypes = async (req, res) => {
  try {
    const data = await PATIENTType.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getPatientTypesDropdown = async (req, res) => {
  try {
    const data = await PATIENTType.find(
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

exports.updatePatientType = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, status } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await PATIENTType.findByIdAndUpdate(id, {
      type,
      status
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, type, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deletePatientType = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await PATIENTType.findByIdAndUpdate(id, {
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
