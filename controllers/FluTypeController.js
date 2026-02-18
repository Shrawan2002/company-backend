const FluType = require("../models/FluTypeModel");

exports.createFluType = async (req, res) => {
  try {
    const { flutypename } = req.body;

    const data = await FluType.create({
      flutypename,
      status: "active",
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

exports.getAllFluType = async (req, res) => {
  try {
    const data = await FluType.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getFluTypeDropdown = async (req, res) => {
  try {
    const data = await FluType.find(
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

exports.updateFluType = async (req, res) => {
  try {
    const { id } = req.params;
    const { flutypename } = req.body;
    const updatedRecord = await FluType.findByIdAndUpdate(id, {
      flutypename,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, flutypename },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


exports.cancelFluType = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await FluType.findByIdAndUpdate(id, {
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

exports.deleteFluType = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await FluType.findByIdAndUpdate(id, {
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
