const City = require("../models/CityMasterModel");
const cityService = require("../service/cityService");
const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await City.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createcity = async (req, res) => {
  try {
    const { city, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await City.create({ city, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllcity = async (req, res) => {
  try {
    const data = await City.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getcitydropdown = async (req, res) => {
  try {
    const data = await City.find(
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

exports.updatecity = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, city } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await City.findByIdAndUpdate(id, { city, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, city, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelcity = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await City.findByIdAndUpdate(id, {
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

exports.deletecity = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await City.findByIdAndUpdate(id, {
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




// Controller to handle bulk import
exports.bulkImport = async (req, res) => {
  try {
    const result = await cityService.bulkImport(req.filePath); // filePath should be passed dynamically
    res.status(200).json({ message: "Cities imported successfully", result });
  } catch (error) {
    res.status(500).json({ message: "Error importing cities", error });
  }
};
