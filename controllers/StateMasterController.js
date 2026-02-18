const State = require("../models/StateMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await State.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createstatemaster = async (req, res) => {
  try {
    const { state, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await State.create({ state, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllstatemaster = async (req, res) => {
  try {
    const data = await State.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getStateDropdown = async (req, res) => {
  try {
    const data = await State.find(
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

exports.updateState = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, state } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await State.findByIdAndUpdate(id, { state, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, state, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelState = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await State.findByIdAndUpdate(id, {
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

exports.deleteState = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await State.findByIdAndUpdate(id, {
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
