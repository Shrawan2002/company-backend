const Location = require("../models/LocationMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await Location.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createLocation = async (req, res) => {
  try {
    const { location, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await Location.create({
      location,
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

exports.getAllLocation = async (req, res) => {
  try {
    const data = await Location.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getLocationDropdown = async (req, res) => {
  try {
    const data = await Location.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, location } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await Location.findByIdAndUpdate(id, {
      location,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, location, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await Location.findByIdAndUpdate(id, {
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

exports.deleteLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Location.findByIdAndUpdate(id, {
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