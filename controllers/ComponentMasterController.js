const Component = require("../models/ComponentMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await Component.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createcomponent = async (req, res) => {
  try {
    const { component, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await Component.create({ component, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllComponent = async (req, res) => {
  try {
    const data = await Component.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getcomponentdropdown = async (req, res) => {
  try {
    const data = await Component.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updatecomponent = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, component } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await Component.findByIdAndUpdate(id, { component, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, component, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelcomponent = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await Component.findByIdAndUpdate(id, {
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

exports.deletecomponent = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Component.findByIdAndUpdate(id, {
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
