const RegionMaster = require("../models/RegionMasterModel");

exports.createRegionMaster = async (req, res) => {
  try {
    const { region, status } = req.body;
    const data = await RegionMaster.create({ region, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllRegionMaster = async (req, res) => {
  try {
    const data = await RegionMaster.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getRegionDropdown = async (req, res) => {
  try {
    const data = await RegionMaster.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateRegion = async (req, res) => {
  try {
    const { id } = req.params;
    const { region, status } = req.body;
    const updatedRecord = await RegionMaster.findByIdAndUpdate(id, { region, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, region, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelRegion = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await RegionMaster.findByIdAndUpdate(id, {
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

exports.deleteRegion = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await RegionMaster.findByIdAndUpdate(id, {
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