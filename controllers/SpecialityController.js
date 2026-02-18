const Speciality = require("../models/SpecialityModel");

exports.createSpeciality = async (req, res) => {
  try {
    const { speciality } = req.body;
    const data = await Speciality.create({
      speciality,
      status: "active",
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

exports.getAllSpeciality = async (req, res) => {
  try {
    const data = await Speciality.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getSpecialityDropdown = async (req, res) => {
  try {
    const data = await Speciality.find(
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

exports.updateSpeciality = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, speciality } = req.body;
    const updatedRecord = await Speciality.findByIdAndUpdate(id, {
      speciality,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, speciality, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelSpeciality = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await Speciality.findByIdAndUpdate(id, {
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

exports.deleteSpeciality = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Speciality.findByIdAndUpdate(id, {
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
