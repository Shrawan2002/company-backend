const Anaesthesia = require("../models/AnaesthesiaMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await Anaesthesia.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createAnaesthesia = async (req, res) => {
  try {
    const { anaesthesia, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await Anaesthesia.create({ anaesthesia, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllAnaesthesia = async (req, res) => {
  try {
    const data = await Anaesthesia.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAnaesthesiaDropdown = async (req, res) => {
  try {
    const data = await Anaesthesia.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateAnaesthesia = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, anaesthesia } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await Anaesthesia.findByIdAndUpdate(id, { anaesthesia, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, anaesthesia, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelAnaesthesia = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await Anaesthesia.findByIdAndUpdate(id, {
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

exports.deleteAnaesthesia = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Anaesthesia.findByIdAndUpdate(id, {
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