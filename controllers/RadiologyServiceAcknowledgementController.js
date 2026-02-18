const ServiceAcknowlegde = require("../models/RadiologyServiceAcknowledgementModel");
const indoorServiceModel = require("../models/IndoorServiceModel")
const opdServiceModel = require("../models/OpdBillingModel")
const RadiologyServiceBookingModel = require("../models/RadiologyServiceBookingModel")
const os = require("os");


exports.createAcknowledgement = async (req, res) => {
  try {
    const { doc_no, bill_no,serviceBilling } = req.body;
    const deviceName = os.hostname();
    const latestDoc = await ServiceAcknowlegde.findOne().sort({ doc_no: -1 });
    const newDocNo = latestDoc ? latestDoc.doc_no + 1 : 1;
    const data = await ServiceAcknowlegde.create({
      ...req.body,
      bill_no,
      doc_no: newDocNo,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    if(serviceBilling === "ipd_service"){
    const indoorService = await indoorServiceModel.findOne({ bill_no });
    if (indoorService) {
      indoorService.radiology_acknowledge = true;
      await indoorService.save();
    }
    }else if (serviceBilling === "opd_service"){
      const opdService = await opdServiceModel.findOne({ bill_no });
    if (opdService) {
      opdService.radiology_acknowledge = true;
      await opdService.save();
    }
    }else{
  const radiologyService = await RadiologyServiceBookingModel.findOne({ bill_no });
    if (radiologyService) {
      radiologyService.radiology_acknowledge = true;
      await radiologyService.save();
    }
    }
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to create Service Acknowledgement");
  }
};


exports.getAllAcknowledge = async (req, res) => {
  const { selectedRadio } = req.query;
  if (!selectedRadio) {
    return res.status(400).json({ success: false, message: "selectedRadio is required" });
  }
  try {
    const data = await ServiceAcknowlegde.aggregate([
      { $unwind: "$services" },
      {
        $match: {
          "services.report_type": selectedRadio,
        },
      },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      {
        $addFields: {
          patient: { $arrayElemAt: ["$patient", 0] },
        },
      },
      { $unwind: { path: "$patient", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: { path: "$patient.sponsor", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: { path: "$patient.consultant", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "servicemasters",
          localField: "services.service",
          foreignField: "_id",
          as: "service_from_servicemasters",
        },
      },
      {
        $addFields: {
          "services.service_name": {
            $arrayElemAt: [
              "$service_from_servicemasters.service_name",
              {
                $indexOfArray: [
                  "$service_from_servicemasters._id",
                  "$services.service",
                ],
              },
            ],
          },
        },
      },
      { $unset: ["service_from_servicemasters"] },
      {
        $project: {
          uhid: 1,
          bill_no: 1,
          ipd_no: 1,
          services: 1,
          doc_no: 1,
          date: 1,
          admission_status: 1,
          patient_name:1,
          patient: {
            address: {
              mobile: 1,
              address: 1,
            },
            consultant: {
              name: 1,
              _id: 1,
            },
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            reg_date: 1,
            gender: 1,
            dob: 1,
            sponsor: {
              name: 1,
            },
          },
        },
      },
    ]);

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error("Aggregation Error:", err);
    res.status(400).send("Failed to fetch Patient detail list");
  }
};



exports.getAllAcknowledgeProcedureReport = async (req, res) => {
  const { selectedRadio } = req.query;

  if (!selectedRadio) {
    return res
      .status(400)
      .json({ success: false, message: "selectedRadio is required" });
  }

  try {
    const data = await ServiceAcknowlegde.aggregate([
      { $unwind: "$services" },
      {
        $match: {
          "services.report_type": selectedRadio,
          procedure_report: false,
        },
      },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      {
        $addFields: {
          patient: { $arrayElemAt: ["$patient", 0] },
        },
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "sponsorDetails",
        },
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsorinfo",
        },
      },
      { $unwind: { path: "$sponsorinfo", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "consultantDetails",
        },
      },
      {
        $lookup: {
          from: "servicemasters",
          localField: "services.service",
          foreignField: "_id",
          as: "serviceDetails",
        },
      },
      {
        $addFields: {
          "patient.sponsor": { $arrayElemAt: ["$sponsorDetails", 0] },
          "patient.consultant": { $arrayElemAt: ["$consultantDetails", 0] },
          "services.service_name": {
            $cond: [
              { $gt: [{ $size: "$serviceDetails" }, 0] },
              { $arrayElemAt: ["$serviceDetails.service_name", 0] },
              null,
            ],
          },
        },
      },
      {
        $project: {
          uhid: 1,
          bill_no: 1,
          ipd_no: 1,
          services: 1,
          doc_no: 1,
          date: 1,
          admission_status: 1,
          patient_name: 1,
          age:1,
          gender:1,
          sponsorinfo:{
            name:1
          },
          patient: {
            address: {
              mobile: 1,
              address: 1,
            },
            consultant: {
              name: 1,
              _id: 1,
            },
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            reg_date: 1,
            gender: 1,
            dob: 1,
            sponsor: {
              name: 1,
            },
          },
        },
      },
    ]);

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error("Aggregation Error:", err);
    res.status(400).json({ success: false, message: "Failed to fetch patient detail list" });
  }
};




exports.updateDefReportType = async (req, res) => {
  try {
    const { id } = req.params;
    const { service_id } = req.body;
    console.log("Request body", req.body);
    const doc = await ServiceAcknowlegde.findById(id);
    if (!doc) {
      return res
        .status(404)
        .json({ success: false, message: "Document not found" });
    }
    const serviceIndex = doc.services.findIndex(
      (service) => service.service.toString() === service_id.toString()
    );
    if (serviceIndex === -1) {
      return res
        .status(404)
        .json({ success: false, message: "Service not found" });
    }
    doc.services[serviceIndex].report_type = "deferred";
    const updatedDoc = await doc.save();
    res.status(200).json({ success: true, data: updatedDoc });
  } catch (err) {
    console.error("Error in updateReportType:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to update report type" });
  }
};

exports.updateCancelReportType = async (req, res) => {
  try {
    const { id } = req.params;
    const { service_id } = req.body;
    const doc = await ServiceAcknowlegde.findById(id);
    if (!doc) {
      return res
        .status(404)
        .json({ success: false, message: "Document not found" });
    }
    const serviceIndex = doc.services.findIndex(
      (service) => service.service.toString() === service_id.toString()
    );
    if (serviceIndex === -1) {
      return res
        .status(404)
        .json({ success: false, message: "Service not found" });
    }
    doc.services[serviceIndex].report_type = "cancelled";
    const updatedDoc = await doc.save();
    res.status(200).json({ success: true, data: updatedDoc });
  } catch (err) {
    console.error("Error in updateReportType:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to update report type" });
  }
};

exports.updateDoneReportType = async (req, res) => {
  try {
    const { id } = req.params;
    const { service_id } = req.body;
    console.log("Request body", req.body);
    const doc = await ServiceAcknowlegde.findById(id);
    if (!doc) {
      return res
        .status(404)
        .json({ success: false, message: "Document not found" });
    }
    const serviceIndex = doc.services.findIndex(
      (service) => service.service.toString() === service_id.toString()
    );
    if (serviceIndex === -1) {
      return res
        .status(404)
        .json({ success: false, message: "Service not found" });
    }
    doc.services[serviceIndex].report_type = "procedure_done";
    const updatedDoc = await doc.save();
    res.status(200).json({ success: true, data: updatedDoc });
  } catch (err) {
    console.error("Error in updateReportType:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to update report type" });
  }
};
