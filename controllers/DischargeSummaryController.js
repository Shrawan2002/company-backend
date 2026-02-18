const DischargeSummary = require("../models/DischargeSummaryModel");
const os = require("os");

exports.createDischargeSummary = async (req, res) => {
  try {
    const deviceName = os.hostname();
    const lastRecord = await DischargeSummary.findOne().sort({ doc_no: -1 });
    const newDocNo = lastRecord ? lastRecord.doc_no + 1 : 1;
    const data = await DischargeSummary.create({
      ...req.body,
      doc_no: newDocNo,
      status: "active",
      createdAt: new Date(),
      CreatedByDevice: deviceName,
    });
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to Create Opd Requisition");
  }
};

exports.updateDischargeSummary = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const data = await DischargeSummary.findByIdAndUpdate(
      id,
      {
        ...updateData,
        status: "active",
        updatedAt: new Date(),
        updatedByDevice,
      },
      { new: true }
    );
    res.status(200).json({
      success: true,
      data: { data, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Discharge Summary");
  }
};

exports.getAllDischargeSummary = async (req, res) => {
  try {
    const { patient_name, limit } = req.query;    
    const condition = {};

    if (patient_name) {
      const regex = { $regex: patient_name, $options: "i" };
      condition["$or"] = [
        { "patient_name": regex }, 
        { uhid: regex },
        { ipd_no: regex }
      ];
    }
    let query = DischargeSummary.find(condition).sort({ createdAt: -1 });
    if (limit && !isNaN(limit) && parseInt(limit) > 0) {
      query = query.limit(parseInt(limit));
    }
    const summary = await query
      .populate("medicine.dose_id")
      .populate("medicine.frequency_id");
    res.status(200).json({ success: true, data: summary });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get all Discharge Summary");
  }
};


exports.cancelDischargeSummary = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await DischargeSummary.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...deleteRecord, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deleteDischargeSummary = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await DischargeSummary.findByIdAndUpdate(id, {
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
