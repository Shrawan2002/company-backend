const WardMasterModel = require("../models/WardMasterModel");

exports.createWardMaster = async (req, res) => {
  try {
    const data = await WardMasterModel.create({
      ...req.body,
      status: "active",
      createdAt: new Date(),
    });
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Ward Master");
  }
};

exports.getAllWardMaster = async (req, res) => {
  try {
    const data = await WardMasterModel.find();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Ward master list");
  }
};

exports.getWardMasterDropdown = async (req, res) => {
  try {
    const data = await WardMasterModel.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load Ward Master dropdown");
  }
};

exports.updateWardMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await WardMasterModel.findByIdAndUpdate(id, {
      ...req.body,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), ...req.body, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Ward Master");
  }
};

exports.cancelWardMaster = async (req, res) => {
  try {
    const { id } = req.params;
    await WardMasterModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Cancel Ward Master");
  }
};

exports.deleteWardMaster = async (req, res) => {
  try {
    const { id } = req.params;
    await WardMasterModel.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Ward Master");
  }
};
