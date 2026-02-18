const LisUnitMaster = require("../models/LisUnitMaster");

exports.createunit = async (req, res) => {
  try {
    const { unit_name } = req.body;

    const data = await LisUnitMaster.create({
      unit_name,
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

exports.getAllunit = async (req, res) => {
  try {
    const data = await LisUnitMaster.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getunitdropdown = async (req, res) => {
  try {
    const data = await LisUnitMaster.find(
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

exports.updateunit = async (req, res) => {
  try {
    const { id } = req.params;
    const { unit_name } = req.body;
    const updatedRecord = await LisUnitMaster.findByIdAndUpdate(id, {
      unit_name,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, unit_name, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelunit = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await LisUnitMaster.findByIdAndUpdate(id, {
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

exports.deleteunit = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await LisUnitMaster.findByIdAndUpdate(id, {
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
