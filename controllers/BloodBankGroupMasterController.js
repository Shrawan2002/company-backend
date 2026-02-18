const BloodBankGroup = require("../models/BloodBankGroupMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await BloodBankGroup.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createGroup = async (req, res) => {
  try {
    const { group, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await BloodBankGroup.create({
      group,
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

exports.getAllGroup = async (req, res) => {
  try {
    const data = await BloodBankGroup.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getGroupDropdown = async (req, res) => {
  try {
    const data = await BloodBankGroup.find(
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

exports.updateGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, group } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await BloodBankGroup.findByIdAndUpdate(id, {
      group,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, group, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await BloodBankGroup.findByIdAndUpdate(id, {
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

exports.deleteGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await BloodBankGroup.findByIdAndUpdate(id, {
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
