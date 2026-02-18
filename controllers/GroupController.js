const Group = require("../models/GroupModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await Group.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createGroup = async (req, res) => {
  try {
    const { groupname, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await Group.create({
      groupname,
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

exports.getAllGroup = async (req, res) => {
  const {groupname} = req.query;
  try {
       const condition = {};
    if (groupname) {
      condition["groupname"] = { $regex: groupname, $options: "i" };
    }
    const data = await Group.find(condition);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getGroupDropdown = async (req, res) => {
  try {
    const data = await Group.find(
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

exports.updateGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, groupname } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await Group.findByIdAndUpdate(id, {
      groupname,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, groupname, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await Group.findByIdAndUpdate(id, {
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

exports.deleteGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Group.findByIdAndUpdate(id, {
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
