const BloodBankMaster = require("../models/BloodBankMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await BloodBankMaster.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createBloodBank = async (req, res) => {
  try {
    const { blood_bank_name, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await BloodBankMaster.create({ blood_bank_name, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllBloodBank = async (req, res) => {
  try {
    const data = await BloodBankMaster.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getBloodBankdropdown = async (req, res) => {
  try {
    const data = await BloodBankMaster.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateBloodBank = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, blood_bank_name } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await BloodBankMaster.findByIdAndUpdate(id, { blood_bank_name, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, blood_bank_name, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelBloodBnak = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await BloodBankMaster.findByIdAndUpdate(id, {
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

exports.deleteBloodBank = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await BloodBankMaster.findByIdAndUpdate(id, {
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
