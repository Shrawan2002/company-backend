const BinMaster = require("../models/BinMasterModel");

exports.createBinMaster = async (req, res) => {
  try {
    const { bin, status } = req.body;
    const data = await BinMaster.create({ bin, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllbin = async (req, res) => {
  try {
    const data = await BinMaster.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getBindropdown = async (req, res) => {
  try {
    const data = await BinMaster.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateBin = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, bin } = req.body;
    const updatedRecord = await BinMaster.findByIdAndUpdate(id, { bin, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord,bin, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelBin = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await BinMaster.findByIdAndUpdate(id, {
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

exports.deleteBin = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await BinMaster.findByIdAndUpdate(id, {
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
