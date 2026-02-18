const ReasonMaster = require("../models/ReasonMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await ReasonMaster.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createReasonMaster = async (req, res) => {
  try {
    const { reason, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await ReasonMaster.create({
      reason,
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

exports.getAllReasonMaster = async (req, res) => {
  try {
    const data = await ReasonMaster.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getReasonMasterDropdown = async (req, res) => {
  try {
    const data = await ReasonMaster.find(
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

exports.updateReasonMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await ReasonMaster.findByIdAndUpdate(id, {
      reason,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, reason, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelReasonMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await ReasonMaster.findByIdAndUpdate(id, {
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

exports.deleteReasonMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await ReasonMaster.findByIdAndUpdate(id, {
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
