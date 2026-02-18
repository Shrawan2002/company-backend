const VisitTypeMasterModel = require("../models/VisitTypeMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await VisitTypeMasterModel.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createVisitTypeMaster = async (req, res) => {
  try {
    const { status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const visitTypeMaster = await VisitTypeMasterModel.create({
      ...req.body,
      status,
      createdAt: new Date(),
    });
    res.status(200).json({ success: true, data: visitTypeMaster });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Visit Type Master");
  }
};

exports.getAllVisitTypeMaster = async (req, res) => {
  try {
    const data = await VisitTypeMasterModel.find();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Visit Type Master list");
  }
};

exports.getVisitTypeMasterDropdown = async (req, res) => {
  try {
    const data = await VisitTypeMasterModel.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load Visit Type Master dropdown");
  }
};

exports.updateVisitTypeMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, status } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const data = await VisitTypeMasterModel.findByIdAndUpdate(id, {
      ...req.body,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), ...req.body, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Visit Type Master");
  }
};

exports.cancelVisitTypeMaster = async (req, res) => {
  try {
    const { id } = req.params;
    await VisitTypeMasterModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Cancel Visit Type Master");
  }
};

exports.deleteVisitTypeMaster = async (req, res) => {
  try {
    const { id } = req.params;
    await VisitTypeMasterModel.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Visit Type Master");
  }
};
