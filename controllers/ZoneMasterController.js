const Zone = require("../models/ZoneMasterModel");


exports.createzone = async (req, res) => {
  try {
    const { zone, status } = req.body;
    const data = await Zone.create({ zone, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllzone = async (req, res) => {
  try {
    const data = await Zone.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getZonedropdown = async (req, res) => {
  try {
    const data = await Zone.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updatezone = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, zone} = req.body;

    const updatedRecord = await Zone.findByIdAndUpdate(id, { zone, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord,zone, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelzone = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await Zone.findByIdAndUpdate(id, {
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

exports.deletezone = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Zone.findByIdAndUpdate(id, {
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
