const BloodType = require("../models/BloodTypeMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await BloodType.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createBloodType = async (req, res) => {
  try {
    const { blood_type, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await BloodType.create({ blood_type, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllBloodType = async (req, res) => {
  try {
    const data = await BloodType.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getBloodtypedropdown = async (req, res) => {
  try {
    const data = await BloodType.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateBloodType = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, blood_type} = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await BloodType.findByIdAndUpdate(id, { blood_type, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, blood_type, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelBloodType = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await BloodType.findByIdAndUpdate(id, {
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

exports.deleteBloodType = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await BloodType.findByIdAndUpdate(id, {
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
