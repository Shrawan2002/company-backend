const Remarks = require("../models/LisRemarksModel");

exports.createremarks = async (req, res) => {
  try {
    const { remarks } = req.body;

    const data = await Remarks.create({
      remarks,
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

exports.getAllremarks = async (req, res) => {
  try {
    const data = await Remarks.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getremarksdropdown = async (req, res) => {
  try {
    const data = await Remarks.find(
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

exports.updateremarks = async (req, res) => {
  try {
    const { id } = req.params;
    const { remarks } = req.body;
    const updatedRecord = await Remarks.findByIdAndUpdate(id, {
      remarks,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, remarks, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deleteremarks = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Remarks.findByIdAndUpdate(id, {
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
