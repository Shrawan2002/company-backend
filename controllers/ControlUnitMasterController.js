const ControlUnit = require("../models/ControlUnitModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await ControlUnit.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createControlUnit = async (req, res) => {
  try {
    const { master_type, control_name, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await ControlUnit.create({
      master_type,
      control_name,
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

exports.getAllControlUnit = async (req, res) => {
  try {
    const data = await ControlUnit.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllControlUnitDropdown = async (req, res) => {
  try {
    const data = await ControlUnit.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateControlUnit = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, master_type, control_name } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await ControlUnit.findByIdAndUpdate(id, {
      master_type,
      control_name,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, master_type, control_name, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


exports.cancelControlUnit = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await ControlUnit.findByIdAndUpdate(id, {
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

exports.deleteControlUnit = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await ControlUnit.findByIdAndUpdate(id, {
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
