const RelationMaster = require("../models/RelationModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await RelationMaster.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createRelationMaster = async (req, res) => {
  try {
    const { name, title, gender, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await RelationMaster.create({
      name,
      title,
      gender,
      status,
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

exports.getAllRelationMaster = async (req, res) => {
  try {
    const data = await RelationMaster.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getRelationMasterDropdown = async (req, res) => {
  try {
    const data = await RelationMaster.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateRelationMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, title, gender, status } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await RelationMaster.findByIdAndUpdate(id, {
      name,
      title,
      gender,
      status
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, name, title, gender, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelRelationMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await RelationMaster.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...cancelRecord, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deleteRelationMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await RelationMaster.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...deleteRecord, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
