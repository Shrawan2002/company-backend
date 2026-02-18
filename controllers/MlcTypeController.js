const MlcTypeModel = require("../models/MlcTypeModel");

exports.createMlcType = async (req, res) => {
  try {
    const { mlc_type, status } = req.body;
    const data = await MlcTypeModel.create({ mlc_type, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllMlcType = async (req, res) => {
  try {
    const data = await MlcTypeModel.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getMlcTypesDropdown = async (req, res) => {
  try {
    const data = await MlcTypeModel.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateMlcType = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, mlc_type } = req.body;
    const updatedRecord = await MlcTypeModel.findByIdAndUpdate(id, { mlc_type, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, mlc_type, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelMlcType = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await MlcTypeModel.findByIdAndUpdate(id, {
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

exports.deleteMlcType = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await MlcTypeModel.findByIdAndUpdate(id, {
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