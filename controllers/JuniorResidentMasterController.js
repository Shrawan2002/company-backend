const JuniorResidentMaster = require("../models/JuniorResidentMasterModel");


exports.createJuniorResident = async (req, res) => {
  try {
    const { junior_residentname,department,mobile, status } = req.body;
    const data = await JuniorResidentMaster.create({junior_residentname,department,mobile, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllJuniorResident = async (req, res) => {
  try {
    const data = await JuniorResidentMaster.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getJuniorResidentdropdown = async (req, res) => {
  try {
    const data = await JuniorResidentMaster.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateJuniorResident = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, junior_residentname,department,mobile,} = req.body;

    const updatedRecord = await JuniorResidentMaster.findByIdAndUpdate(id, { junior_residentname,department,mobile, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord,junior_residentname,department,mobile,status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelJuniorResident = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await JuniorResidentMaster.findByIdAndUpdate(id, {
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

exports.deleteJuniorResident = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await JuniorResidentMaster.findByIdAndUpdate(id, {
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
