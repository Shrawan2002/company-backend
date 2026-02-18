const OperationTheatre = require("../models/OperationMasterModel");



exports.createOperationTheatre = async (req, res) => {
  try {
    const {  operationtheatre,overlooklimit, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await OperationTheatre.create({ operationtheatre, overlooklimit, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllOperationTheatre = async (req, res) => {
  try {
    const data = await OperationTheatre.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getOperationtheatreDropdown = async (req, res) => {
  try {
    const data = await OperationTheatre.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateOperationtheatre = async (req, res) => {
  try {
    const { id } = req.params;
    const { status,  operationtheatre,overlooklimit } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await OperationTheatre.findByIdAndUpdate(id, { operationtheatre,overlooklimit, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, operationtheatre,overlooklimit, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelOperationTheatre = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await OperationTheatre.findByIdAndUpdate(id, {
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

exports.deleteOperationtheatre = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await OperationTheatre.findByIdAndUpdate(id, {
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