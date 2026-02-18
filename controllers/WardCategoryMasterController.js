const WardCategoryMasterModel = require("../models/WardCategoryMasterModel");

exports.createWardCategoryMaster = async (req, res) => {
  try {
    const data = await WardCategoryMasterModel.create({
      ...req.body,
      status: "active",
      createdAt: new Date(),
    });
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Ward Category Master");
  }
};

exports.getAllWardCategoryMaster = async (req, res) => {
  try {
    const data = await WardCategoryMasterModel.find();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Ward Category master list");
  }
};

exports.getWardCategoryMasterDropdown = async (req, res) => {
  try {
    const data = await WardCategoryMasterModel.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load Ward Category Master dropdown");
  }
};

exports.updateWardCategoryMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await WardCategoryMasterModel.findByIdAndUpdate(id, {
      ...req.body,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), ...req.body, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Ward Category Master");
  }
};


exports.cancelWardCategoryMaster = async (req, res) => {
  try {
    const { id } = req.params;
    await WardCategoryMasterModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Cancel Ward Category Master");
  }
};


exports.deleteWardCategoryMaster = async (req, res) => {
  try {
    const { id } = req.params;
    await WardCategoryMasterModel.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Ward Category Master");
  }
};
