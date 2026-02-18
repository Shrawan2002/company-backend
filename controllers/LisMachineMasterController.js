const Machine = require("../models/LisMachineModel");

exports.createmachine = async (req, res) => {
  try {
    const { machine_name, machine_code } = req.body;

    const data = await Machine.create({
      machine_name,
      machine_code,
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

exports.getAllmachine = async (req, res) => {
  try {
    const data = await Machine.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getmachinedropdown = async (req, res) => {
  try {
    const data = await Machine.find(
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

exports.updatemachine = async (req, res) => {
  try {
    const { id } = req.params;
    const { machine_name, machine_code } = req.body;
    const updatedRecord = await Machine.findByIdAndUpdate(id, {
      machine_name,
      machine_code,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, machine_name, machine_code, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deletemachine = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Machine.findByIdAndUpdate(id, {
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
