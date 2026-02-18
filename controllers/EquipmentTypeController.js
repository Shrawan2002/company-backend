const EquimentType = require("../models/EquimentTypeMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await EquimentType.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createEquipmentType = async (req, res) => {
  try {
    const { equipmenttype, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await  EquimentType.create({ equipmenttype , status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllEquipmentType = async (req, res) => {
  try {
    const data = await EquimentType.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getEquipmentDropdown = async (req, res) => {
  try {
    const data = await EquimentType.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateEquipmentType = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, equipmenttype } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await EquimentType.findByIdAndUpdate(id, { equipmenttype, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, equipmenttype, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelEquipmentType = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await  EquimentType.findByIdAndUpdate(id, {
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

exports.deleteEquipmentType = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await EquimentType.findByIdAndUpdate(id, {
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