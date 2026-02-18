const Specimen = require("../models/SpecimenMasterModel");

exports.createspecimen = async (req, res) => {
  try {
    const { specimen_name } = req.body;

    const data = await Specimen.create({
      specimen_name,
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

exports.getAllspecimen = async (req, res) => {
  try {
    const data = await Specimen.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getspecimendropdown = async (req, res) => {
  try {
    const data = await Specimen.find(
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

exports.updatespecimen = async (req, res) => {
  try {
    const { id } = req.params;
    const { specimen_name } = req.body;
    const updatedRecord = await Specimen.findByIdAndUpdate(id, {
      specimen_name,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, specimen_name, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelspecimen = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await Specimen.findByIdAndUpdate(id, {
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

exports.deletespecimen = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Specimen.findByIdAndUpdate(id, {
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
