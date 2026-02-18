const dischargesummarytemplatemaster = require("../models/DischargeSummaryTemplateMasterModel");



exports.createDischargeTemplate = async (req, res) => {
  try {
    const { heading,details, status } = req.body;
    const data = await dischargesummarytemplatemaster.create({ heading,details, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllDischargeTemplate = async (req, res) => {
  try {
    const data = await dischargesummarytemplatemaster.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};



exports.updateDischargeTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { heading,details,status } = req.body;
    const updatedRecord = await dischargesummarytemplatemaster.findByIdAndUpdate(id, {heading,details, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord,heading,details, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelDischargeTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await dischargesummarytemplatemaster.findByIdAndUpdate(id, {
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

exports.deleteDischargeTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await dischargesummarytemplatemaster.findByIdAndUpdate(id, {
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