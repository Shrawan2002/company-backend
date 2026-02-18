const Sensititvity = require("../models/LisSensitivityMasterModel");

exports.createsensitivity = async (req, res) => {
  try {
    const { sensitivity_name, sequence_no } = req.body;

    const data = await Sensititvity.create({
      sensitivity_name,
      sequence_no,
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

exports.getAllsensitivity = async (req, res) => {
  try {
    const data = await Sensititvity.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getsensitivitydropdown = async (req, res) => {
  try {
    const data = await Sensititvity.find(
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

exports.updatesensitivity = async (req, res) => {
  try {
    const { id } = req.params;
    const { sensitivity_name, sequence_no } = req.body;
    const updatedRecord = await Sensititvity.findByIdAndUpdate(id, {
      sensitivity_name,
      sequence_no,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: {
        ...updatedRecord,
        sensitivity_name,
        sequence_no,
        status: "active",
      },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deletesensitivity = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Sensititvity.findByIdAndUpdate(id, {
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
