const Unit = require("../models/UnitMasterModel");


exports.createunit = async (req, res) => {
  try {
    const { unit, status } = req.body;
    const data = await Unit.create({ unit, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllunit = async (req, res) => {
  try {
    const data = await Unit.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getUnitdropdown = async (req, res) => {
  try {
    const data = await Unit.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateunit = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, unit} = req.body;

    const updatedRecord = await Unit.findByIdAndUpdate(id, { unit, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord,unit, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelUnit = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await Unit.findByIdAndUpdate(id, {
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

exports.deleteUnit = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Unit.findByIdAndUpdate(id, {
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
