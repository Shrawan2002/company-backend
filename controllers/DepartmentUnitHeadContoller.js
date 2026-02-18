const DepartmentUnitHeadModel = require("../models/DepartmentUnitHeadModal");


const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await DepartmentUnitHeadModel.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

 
exports.createDepartmentUnitHead = async (req, res) => {
  try {
    const { status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const DepartmentUnitHead = await DepartmentUnitHeadModel.create({
      ...req.body,
      status,
      createdAt: new Date(),
    });
    res.status(200).json({ success: true, data: DepartmentUnitHead });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Department Unit Master");
  }
};

exports.getAllDepartmentUnitHead = async (req, res) => {
  try {
    const data = await DepartmentUnitHeadModel.find();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Department Unit master list");
  }
};

exports.getDepartmentUnitHeadDropdown = async (req, res) => {
  try {
    const data = await DepartmentUnitHeadModel.find({
      status: { $ne: "inactive" },
      status: { $ne: "deleted" }
    });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load Department Unit Master dropdown");
  }
};

exports.updateDepartmentUnitHead = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, status } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const data = await DepartmentUnitHeadModel.findByIdAndUpdate(id, {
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

exports.cancelDepartmentUnitHead = async (req, res) => {
  try {
    const { id } = req.params;
    await DepartmentUnitHeadModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Department Unit Master");
  }
};

exports.deleteDepartmentUnitHead = async (req, res) => {
  try {
    const { id } = req.params;
    await DepartmentUnitHeadModel.findByIdAndUpdate(id, {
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
