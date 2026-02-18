const FeeGroup = require("../models/FeeGroupModel");

exports.createFeegroup = async (req, res) => {
  try {
    const { feegroup } = req.body;
    const data = await FeeGroup.create({
      feegroup,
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

exports.getAllFeegroup = async (req, res) => {
  try {
    const data = await FeeGroup.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getFeegroupDropdown = async (req, res) => {
  try {
    const data = await FeeGroup.find(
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

exports.updateFeegroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { feegroup, status } = req.body;
    const updatedRecord = await FeeGroup.findByIdAndUpdate(id, {
      feegroup,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, feegroup, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelFeegroup = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await FeeGroup.findByIdAndUpdate(id, {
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

exports.deleteFeegroup = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await FeeGroup.findByIdAndUpdate(id, {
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
