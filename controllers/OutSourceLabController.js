const OutSourceLab = require("../models/OutSourceLabModel");

exports.createoutsoureclab = async (req, res) => {
  try {
    const { lab_name } = req.body;

    const data = await OutSourceLab.create({
      lab_name,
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

exports.getAlloutsourcelab = async (req, res) => {
  try {
    const data = await OutSourceLab.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getoutsourcedropdown = async (req, res) => {
  try {
    const data = await OutSourceLab.find(
      { status: { $ne: "inactive" } },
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

exports.updateoutsourcelab = async (req, res) => {
  try {
    const { id } = req.params;
    const { lab_name } = req.body;
    const updatedRecord = await OutSourceLab.findByIdAndUpdate(id, {
      lab_name,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, lab_name, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deleteoutsourcelab = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await OutSourceLab.findByIdAndUpdate(id, {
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
