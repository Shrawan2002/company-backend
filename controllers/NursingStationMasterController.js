const NursingStationMasterModel = require("../models/NursingStationMasterModel");


const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await NursingStationMasterModel.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createNursingStationMaster = async (req, res) => {
  try {

    const { status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const nursingStationMaster = await NursingStationMasterModel.create({
      ...req.body,
      status,
      createdAt: new Date(),
    });
    res.status(200).json({ success: true, data: nursingStationMaster });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Nursing Station Master");
  }
};

exports.getAllNursingStationMaster = async (req, res) => {
  try {
    const data = await NursingStationMasterModel.find();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Nursing Station master list");
  }
};

exports.getNursingStationMasterDropdown = async (req, res) => {
  try {
    const data = await NursingStationMasterModel.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load Nursing Station Master dropdown");
  }
};

exports.updateNursingStationMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, status } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const data = await NursingStationMasterModel.findByIdAndUpdate(id, {
      ...req.body,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), ...req.body, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Nursing Station Master");
  }
};

exports.cancelNursingStationMaster = async (req, res) => {
  try {
    const { id } = req.params;
    await NursingStationMasterModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Nursing Station Master");
  }
};


exports.deleteNursingStationMaster = async (req, res) => {
  try {
    const { id } = req.params;
    await NursingStationMasterModel.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Nursing Station Master");
  }
};
