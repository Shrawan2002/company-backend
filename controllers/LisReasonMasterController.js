const Reason = require("../models/LisReasonMasterModel");

exports.createreason = async (req, res) => {
  try {
    const { reason } = req.body;

    const data = await Reason.create({
      reason,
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

exports.getAllreason = async (req, res) => {
  try {
    const data = await Reason.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getreasondropdown = async (req, res) => {
  try {
    const data = await Reason.find(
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

exports.updatereason = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const updatedRecord = await Reason.findByIdAndUpdate(id, {
      reason,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, reason, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deletereason = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Reason.findByIdAndUpdate(id, {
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
