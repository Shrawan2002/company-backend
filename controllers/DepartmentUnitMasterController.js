const DepartmentUnitMasterModel = require("../models/DepartmentUnitMasterModel");


const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await DepartmentUnitMasterModel.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};


exports.createDepartmentUnitMaster = async (req, res) => {
  try {
    const { status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const departmentUnitMaster = await DepartmentUnitMasterModel.create({
      ...req.body,
      status,
      createdAt: new Date(),
    });
    res.status(200).json({ success: true, data: departmentUnitMaster });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Department Unit Master");
  }
};

exports.getAllDepartmentUnitMaster = async (req, res) => {
  try {
    const data = await DepartmentUnitMasterModel.find();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Department Unit master list");
  }
};

exports.getDepartmentUnitMasterDropdown = async (req, res) => {
  try {
    const data = await DepartmentUnitMasterModel.find(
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

exports.updateDepartmentUnitMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, status } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const data = await DepartmentUnitMasterModel.findByIdAndUpdate(id, {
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

exports.cancelDepartmentUnitMaster = async (req, res) => {
  try {
    const { id } = req.params;
    await DepartmentUnitMasterModel.findByIdAndUpdate(id, {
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

exports.deleteDepartmentUnitMaster = async (req, res) => {
  try {
    const { id } = req.params;
    await DepartmentUnitMasterModel.findByIdAndUpdate(id, {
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
