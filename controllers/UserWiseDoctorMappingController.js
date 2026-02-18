const UserWiseDoctorMappingModel = require("../models/UserWiseDoctorMappingModel");


exports.createDoctorMapping = async (req, res) => {
  try {
    console.log(req.body,"REQ BODY")
    const data = await UserWiseDoctorMappingModel.create({
      ...req.body,
      status: "active",
      createdAt: new Date(),
    });
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create User Wise Doctor Mapping");
  }
};


exports.getDoctorMappingList = async (req, res) => {
  try {
    const { name } = req.query;
    const condition = {};
    if (name) {
      condition["user"] = name;
    }
    const data = await UserWiseDoctorMappingModel.find(condition)
      .populate("user", "_id first_name last_name")
      .populate("selectedDoctors", "_id name");
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch User List");
  }
};

exports.updateDoctorMapping = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, user,selectedDoctors } = req.body;
    const updatedRecord = await UserWiseDoctorMappingModel.findByIdAndUpdate(id, {
      user,
      selectedDoctors,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, user,selectedDoctors, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


exports.getDoctorMappingDropdown = async (req, res) => {
  try {
    const data = await UserWiseDoctorMappingModel.find()
      .populate("user", "_id first_name last_name") 
      .populate("selectedDoctors", "_id name")  
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch User List");
  }
};