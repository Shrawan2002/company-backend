const EmrMainGroup = require("../models/EmrMainGroupModel");

exports.createEmrMainGroup = async (req, res) => {
  try {
    const { emr_group_name } = req.body;

    const data = await EmrMainGroup.create({
      emr_group_name,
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

exports.getAllEmrMainGroup = async (req, res) => {
  try {
    const data = await EmrMainGroup.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getEmrMainGroupDropdown = async (req, res) => {
  try {
    const data = await EmrMainGroup.find(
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

exports.updateEmrMainGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { emr_group_name } = req.body;
    const updatedRecord = await EmrMainGroup.findByIdAndUpdate(id, {
      emr_group_name,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, emr_group_name, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deleteEmrMainGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await EmrMainGroup.findByIdAndUpdate(id, {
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
