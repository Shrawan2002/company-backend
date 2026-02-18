const OPDType = require("../models/OpdTypeModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await OPDType.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createopdtype = async (req, res) => {
  try {
    const { type, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await OPDType.create({ type, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllOpdTypes = async (req, res) => {
  try {
    const data = await OPDType.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getOpdTypesDropdown = async (req, res) => {
  try {
    const data = await OPDType.find(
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

exports.updateOpdType = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, type } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await OPDType.findByIdAndUpdate(id, { type, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, type, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelOpdType = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await OPDType.findByIdAndUpdate(id, {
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

exports.deleteOpdType = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await OPDType.findByIdAndUpdate(id, {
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
