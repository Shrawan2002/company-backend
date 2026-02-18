const EquimentMaster = require("../models/EquipmentMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await EquimentMaster.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createEquipmentMaster = async (req, res) => {
  try {
    const { equipmenttype, status,equipment } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await  EquimentMaster.create({ equipmenttype ,equipment, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllEquipmentMaster = async (req, res) => {
  try {
    const data = await EquimentMaster.find({}, "-__v")
    .populate('equipmenttype')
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
    const data = await EquimentMaster.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateEquipmentMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, equipmenttype,equipment } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await EquimentMaster.findByIdAndUpdate(id, { equipmenttype, equipment,status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, equipmenttype,equipment, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelEquipmentMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await  EquimentMaster.findByIdAndUpdate(id, {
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

exports.deleteEquipmentMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await EquimentMaster.findByIdAndUpdate(id, {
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