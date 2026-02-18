const FloorMasterModel = require("../models/FloorMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await FloorMasterModel.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createFloorMaster = async (req, res) => {
  try {
    const { status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const floorMaster = await FloorMasterModel.create({
      ...req.body,
      status,
      createdAt: new Date(),
    });
    res.status(200).json({ success: true, data: floorMaster });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Department Unit Master");
  }
};

exports.getAllFloorMaster = async (req, res) => {
  try {
    const data = await FloorMasterModel.find();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Department Unit master list");
  }
};

exports.getFloorMasterDropdown = async (req, res) => {
  try {
    const data = await FloorMasterModel.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load Department Unit Master dropdown");
  }
};

exports.updateFloorMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, status } = req.body;
    const data = await FloorMasterModel.findByIdAndUpdate(id, {
      ...req.body,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), ...req.body, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Department Unit Master");
  }
};

exports.cancelFloorMaster = async (req, res) => {
  try {
    const { id } = req.params;
    await FloorMasterModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Cancel Department Unit Master");
  }
};

exports.deleteFloorMaster = async (req, res) => {
  try {
    const { id } = req.params;
    await FloorMasterModel.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Department Unit Master");
  }
};
