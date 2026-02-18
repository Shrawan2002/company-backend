const RadiologyProcedureReport = require("../models/RadiologyProcedureReportModel");
const RadiologyServiceAcknowledgementModel = require("../models/RadiologyServiceAcknowledgementModel")
const os = require("os");

exports.createRadiologyProcedureReport = async (req, res) => {
  try {
    const {doc_no} = req.body;
    const deviceName = os.hostname();
    const latestReportNo = await RadiologyProcedureReport.findOne().sort({
      report_no: -1,
    });
    const newReportNo = latestReportNo ? latestReportNo.report_no + 1 : 1;
    const data = await RadiologyProcedureReport.create({
      ...req.body,
      doc_no,
      report_no: newReportNo,
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
        const serviceAcknowledgment = await RadiologyServiceAcknowledgementModel.findOne({doc_no});
        if (serviceAcknowledgment) {
          serviceAcknowledgment.procedure_report= true;
          await serviceAcknowledgment.save();
        }
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllRadiologyProcedureReport = async (req, res) => {
  try {
    const { patient_name, uhid } = req.query;
    const condition = {};
    if (patient_name) {
      condition["patient_name"] = { $regex: patient_name, $options: "i" };
    }
    if (uhid) {
      condition["uhid"] = uhid;
    }
    let query = RadiologyProcedureReport.find(condition);
    query = query.sort({ createdAt: -1 });
    if (!patient_name) {
      query = query.limit(10);
    }
    const ProcedureReport = await query
    .populate("service_name")
    .populate('diagnosis_name')
    .populate("rep_doctor")
    res.status(200).json({
      success: true,
      data: ProcedureReport,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};


exports.getAllRadiologyProcedureReportIPD = async (req, res) => {
  try {
    const { patient_name, ipd_no } = req.query;
    const condition = {};
    if (patient_name) {
      condition["patient_name"] = { $regex: patient_name, $options: "i" };
    }
    if (ipd_no) {
      condition["ipd_no"] = ipd_no;
    }
    let query = RadiologyProcedureReport.find(condition);
    query = query.sort({ createdAt: -1 });
    if (!patient_name) {
      query = query.limit(10);
    }
    const ProcedureReport = await query
    .populate("service_name")
    .populate('diagnosis_name')
    .populate("rep_doctor")
    res.status(200).json({
      success: true,
      data: ProcedureReport,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};


exports.updateRadiologyProcedureReport = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const updatedRecord = await RadiologyProcedureReport.findByIdAndUpdate(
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
      data: updatedRecord,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelRadiologyProcedure = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await RadiologyProcedureReport.findByIdAndUpdate(id, {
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

exports.deleteRadiologyProcedure = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await RadiologyProcedureReport.findByIdAndUpdate(id, {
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

exports.AuthorizeRadiologyProcedureReport = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await RadiologyProcedureReport.findByIdAndUpdate(id, {
      authorize: true,
    });
    res.status(200).json({
      success: true,
      data: { ...deleteRecord, authorize: true },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
