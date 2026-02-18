const Vertical = require("../models/VerticalModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await Vertical.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createVertical = async (req, res) => {
  try {
    const { verticalname, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await Vertical.create({
      verticalname,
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

exports.getAllVertical = async (req, res) => {
  try {
    const data = await Vertical.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getVerticalDropdown = async (req, res) => {
  try {
    const data = await Vertical.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateVertical = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, verticalname } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await Vertical.findByIdAndUpdate(id, {
      verticalname,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, verticalname, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelVertical = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await Vertical.findByIdAndUpdate(id, {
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

exports.deleteVertical = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Vertical.findByIdAndUpdate(id, {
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
