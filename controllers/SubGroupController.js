const SubGroup = require("../models/SubGroupModel");
const mongoose = require('mongoose')

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await SubGroup.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createSubGroup = async (req, res) => {
  try {
    const { groupname, subgroupname, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await SubGroup.create({
      groupname,
      subgroupname,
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

exports.getAllSubGroup = async (req, res) => {
  try {
    const data = await SubGroup.find({}, "-__v").populate("groupname");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllSubGroupbyGroup = async (req, res) => {
  const { groupname, subgroupname } = req.query;
  try {
    let query = {};
    if (groupname) {
      const groupIds = groupname.split(',').map(id => new mongoose.Types.ObjectId(id.trim()));
      query.groupname = { $in: groupIds };
    }
    if (subgroupname) {
      query.subgroupname = { $regex: new RegExp(subgroupname, 'i') };
    }
    const data = await SubGroup.find(query, "-__v").populate("groupname");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send(err.message);
  }
};



exports.getSubGroupDropdown = async (req, res) => {
  try {
    const data = await SubGroup.find(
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

exports.updateSubGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, groupname, subgroupname } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await SubGroup.findByIdAndUpdate(id, {
      groupname,
      subgroupname,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, groupname, subgroupname, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelSubGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await SubGroup.findByIdAndUpdate(id, {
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

exports.deleteSubGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await SubGroup.findByIdAndUpdate(id, {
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
