const DoctorUnit = require("../models/DoctorUnitModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await DoctorUnit.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createDoctorUnit = async (req, res) => {
  try {
    const { unit, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await DoctorUnit.create({
      unit,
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

exports.getAllDoctorUnits = async (req, res) => {
  try {
    const data = await DoctorUnit.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getDoctorUnitsDropdown = async (req, res) => {
  try {
    const data = await DoctorUnit.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateDoctorUnit = async (req, res) => {
  try {
    const { id } = req.params;
    const { unit, status } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await DoctorUnit.findByIdAndUpdate(id, {
      unit,
      status
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, unit, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelDoctorUnit = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await DoctorUnit.findByIdAndUpdate(id, {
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


exports.deleteDoctorUnit = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await DoctorUnit.findByIdAndUpdate(id, {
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
