const ObjectId = require("mongoose").Types.ObjectId;
const { ageCalculator } = require("../utils/common");
const OpdBillingModel = require("../models/OpdBillingModel");
const IndoorServiceModel = require("../models/IndoorServiceModel");
const IndoorRegisterationModel = require("../models/IndoorRegisterationModel");
const PatientRegisterationModel = require("../models/PatientRegisterationModel");
const ReceiptVoucherModel = require("../models/ReceiptVoucherModel");
const PaymentRefundModel = require("../models/PaymentRefundVoucherModel");
const DoctorModel = require("../models/DoctorModel");
const DepartmentModel = require("../models/DepartmentModel");
const SponsorModel = require("../models/SponsorModel");
const PatientDischargeModel = require("../models/PatientDischargeModel");
const DischargeSummaryModel = require("../models/DischargeSummaryModel");
const ResultEntry = require("../models/LisResultEntryModel");
const ReceiptVoucher = require("../models/ReceiptVoucherModel");
const PaymentRefundVoucher = require("../models/PaymentRefundVoucherModel");
const FinalBills = require("../models/FinalBillModel");
const OpdRequisition = require("../models/OpdRequisitionModel");
const RetailSalePos = require("../models/RetailSalePosModel");
const SchemeAllotment = require("../models/SchemeAllotmentModel");
const InvestigationModel = require("../models/lisInvestigationBookingModel");
const ListestMastersModel = require("../models/LisTestMasterModel");
const ServiceMastersModel = require("../models/ServiceModel");
const AppointmentRegisterReport = require("../models/AppointmentBookingModel");
const FinalBill = require("../models/FinalBillModel");
const SampleCollection = require("../models/LisSampleCollectionModel");
const GoodReceiptNote = require("../models/GoodReceiptNoteModel");
const StockMasterModel = require("../models/StockMasterModel");
const RadiologyStatusReport = require("../models/RadiologyServiceAcknowledgementModel");
const IpdRequisition = require("../models/IpdRequisitionModel");
const IndoorService = require("../models/IndoorServiceModel");
const RoomMaster = require("../models/RoomMasterModel");
const PurchaseOrder = require("../models/PurchaseOrderModel");
const IndentMedicineIssue = require("../models/IndentMedicineIssueModel");
const IndentMedicineReturn = require("../models/IndoorMedicineReturnModel");
const opdRequisition = require("../models/OpdRequisitionModel");
const DietManagement = require("../models/DietManagementModel");
const OtEntryModel = require("../models/OtEntryModel");
const OTScheduleModel = require("../models/OTScheduleModel");
const mongoose = require("mongoose");
const BloodRequestModel = require("../models/BloodRequestModel");
const DonorMasterModel = require("../models/DonorMasterModel");
const BloodIntakeModel = require("../models/BloodIntakeModel");
const moment = require("moment-timezone");
const RadiologyServiceAcknowledgementModel = require("../models/RadiologyServiceAcknowledgementModel");
const RetailSalePosModel = require("../models/RetailSalePosModel");
const RetailSaleReturn = require("../models/RetailSaleReturnModel");
const PurchaseRequisition = require("../models/PurchaseRequisitionModel");
const PurchaseReturn = require("../models/PurchaseReturnModel");
const StockAdjustment = require("../models/StockAdjustmentModel");
const ProductMaster = require("../models/PharmacyProductMasterModel");
const LisTestItemMasterModel = require("../models/LisTestItemMasterModel");
const InvestigationResult = require("../models/LisResultEntryModel");

function getMidnightInIST(date) {
  // Get the current date and time
  const now = date ? new Date(date) : new Date();
  // Set the time to midnight in the local time zone first
  now.setHours(0, 0, 0, 0);
  // Create a new Date object for IST (UTC +05:30)
  const istOffset = 5.5 * 60; // IST is UTC +5:30, so in minutes: 5 * 60 + 30 = 330 minutes
  // Adjust the time to IST (by adding the IST offset)
  now.setMinutes(now.getMinutes() + istOffset);
  return now;
}
function getEndnightInIST(date) {
  // Get the current date and time
  const now = date ? new Date(date) : new Date();
  // Set the time to midnight in the local time zone first
  now.setHours(23, 59, 59, 59);
  // Create a new Date object for IST (UTC +05:30)
  const istOffset = 5.5 * 60; // IST is UTC +5:30, so in minutes: 5 * 60 + 30 = 330 minutes
  // Adjust the time to IST (by adding the IST offset)
  now.setMinutes(now.getMinutes() + istOffset);
  return now;
}

exports.getPatientRegisterationPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");
    const data = await PatientRegisterationModel.findOne({ _id: refId })
      .populate("opd_type")
      .populate("department")
      .populate("consultant")
      .populate("sponsor")
      .populate("consult_unit")
      .populate("ref_by")
      .populate("guardian_type");

    const firstVistedDate = await PatientRegisterationModel.find({
      uhid: data.uhid,
    });
    console.log(firstVistedDate, "HELLO FIRST VISITED DATE");
    const result = {
      uhid: data.uhid,
      first_reg_date: firstVistedDate[0]?.date,
      reg_date: data?.date,
      reg_time: data?.time,
      reg_no: data.reg_no,
      disc: data.disc,
      token_no: data.token_no,
      total: data.total,
      op_no: data.op_no,
      gender: data.gender,
      name: `${data.name_suffix} ${data.first_name} ${data.last_name}`,
      guardian_name: data?.guardian_name
        ? `${data?.guardian_type?.name || ""} ${data.guardian_name}`.trim()
        : "-",
      pay_type: data.receipt_mode,
      opd_type: data.opd_type.type,
      patient_type: data.patient_type?.type,
      address: data.address.address,
      age: `${ageCalculator(data.dob)}`,
      dob: data.dob,
      department: data.department.department,
      consultant: data.consultant.name,
      doctor_qualification:
        data.consultant.qualification_details.qualification_1,
      doctor_room: data.consultant.other_details.opd_room,
      opd_fee: data?.reg,
      sponsor: data.sponsor.name,
      op_date: data.createdAt,
      mobile: data.address.mobile,
      unit: data.consult_unit?.unit,
      visit_no: data.visit_no,
      ref_by: data.ref_by.referral_name,
    };
    Object.keys(result).forEach((key) => {
      if (!result[key] && result[key] !== 0) {
        result[key] = "-";
      }
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res
      .status(400)
      .send("Failed to fetch data for Patient Registeration Print");
  }
};

exports.getPatientRegisterationInvoicePrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");
    const data = await PatientRegisterationModel.findOne({ _id: refId })
      .populate("opd_type")
      .populate("department")
      .populate("consultant")
      .populate("sponsor")
      .populate("disc_type");
    const result = {
      uhid: data.uhid,
      token_no: data.token_no,
      reg_date: data.date,
      reg_time: data.time,
      op_no: data.op_no,
      gender: data.gender,
      name: `${data.name_suffix} ${data.first_name} ${data.last_name}`,
      guardian_name: data.guardian_name,
      pay_type: data.receipt_mode,
      opd_type: data.opd_type.type,
      patient_type: data.patient_type?.type,
      address: data.address.address,
      age: `${ageCalculator(data.dob)}`,
      department: data.department.department,
      consultant: data.consultant.name,
      opd_fee: data.reg,
      discount_name: data?.disc_type?.discount_name,
      sponsor: data.sponsor.name,
      op_date: data.createdAt,
      mobile: data.address.mobile,
      payment_mode: data.payment_mode,
      disc: data.disc,
      total: data.total,
      reg: data.reg,
      total: data.total,
      recd: data.recd,
      other_charge: data.other_charge || 0,
    };
    Object.keys(result).forEach((key) => {
      if (!result[key] && result[key] !== 0) {
        result[key] = "-";
      }
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res
      .status(400)
      .send("Failed to fetch data for Patient Registeration Print");
  }
};

exports.getOPDBillingPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");

    // Aggregate query to get billing data
    const [data] = await OpdBillingModel.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "patient.ref_by",
          foreignField: "_id",
          as: "patient.ref_by",
        },
      },
      { $unwind: "$patient.ref_by" },
    ]);

    // Fetch the list of service names from listestmasters and servicemasters
    const servicesFromList = await ListestMastersModel.find({
      _id: { $in: data.service_items.map((item) => item.service) },
    });
    const servicesFromMaster = await ServiceMastersModel.find({
      _id: { $in: data.service_items.map((item) => item.service) },
    });

    // Create a map for quick lookup
    const serviceNames = {};
    servicesFromList.forEach((service) => {
      serviceNames[service._id] = service.test_name; // For listestmasters
    });
    servicesFromMaster.forEach((service) => {
      serviceNames[service._id] = service.service_name; // For servicemasters
    });

    // Add the service_name field to each service item
    const services = data.service_items.map((item) => {
      const serviceName = serviceNames[item.service] || "-";
      return {
        ...item,
        service_name: serviceName,
      };
    });

    // Prepare the final result
    const result = {
      receiptNo: data?.bill_no || "-",
      billing_date: data?.date || "-",
      billing_time: data?.time || "-",
      uhid: data?.uhid || "-",
      dateTime: data?.createdAt || "-",
      address: data?.patient?.address?.address || "-",
      patientName:
        `${data?.patient?.name_suffix} ${data?.patient?.first_name} ${data?.patient?.last_name}` ||
        "-",
      mobile: data?.patient?.address?.mobile || "-",
      age: `${ageCalculator(data?.patient?.dob) || 0}Y`,
      guardian: data?.patient?.guardian_name || "-",
      gender: data?.patient?.gender || "-",
      ref_by: data?.patient?.ref_by.referral_name || "-",
      department: data?.patient?.department?.department || "-",
      doctor: data?.patient?.consultant?.name || "-",
      sponsor: data?.patient?.sponsor?.name || "-",
      services: services, // Updated with service_name
      total_amt: data?.total_amt || "0",
      net_amt: data?.net_amt || "0",
      service_disc: data?.service_disc || "0",
      total_recpt: data?.total_recpt || "0",
      pay_mode: data?.pay_mode || "0",
      disc_amt: data?.disc_amt || "0",
      balance_amt: data?.balance_amt || "0",
      rec_amt_1: data?.rec_amt_1 || 0,
      rec_amt_2: data?.rec_amt_2 || 0,
    };

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get OPD Billing Print details");
  }
};

exports.getIPDBillingPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");

    // Fetch the main data for the IPD billing
    const [data] = await IndoorServiceModel.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "doctors",
          localField: "indoorRegisteration.consultant_detail.doctor",
          foreignField: "_id",
          as: "consultantDetail.doctor",
        },
      },
      { $unwind: "$consultantDetail.doctor" },
    ]);

    // Fetch services from both listestmasters and servicemasters collections
    const servicesFromList = await ListestMastersModel.find({
      _id: { $in: data.service_items.map((item) => item.service) },
    });
    const servicesFromMaster = await ServiceMastersModel.find({
      _id: { $in: data.service_items.map((item) => item.service) },
    });

    // Create a map for quick lookup of service names
    const serviceNames = {};
    servicesFromList.forEach((service) => {
      serviceNames[service._id] = service.test_name; // For listestmasters
    });
    servicesFromMaster.forEach((service) => {
      serviceNames[service._id] = service.service_name; // For servicemasters
    });

    // Update the service items with the corresponding service_name
    const services = data.service_items.map((item) => {
      const serviceName = serviceNames[item.service] || "-";
      return {
        ...item,
        service_name: serviceName,
      };
    });

    const service_discount = data.service_items.reduce(
      (total, item) => total + item.disc_amt,
      0
    );
    // Prepare the result to send in the response
    const result = {
      receiptNo: data?.bill_no || "-",
      billing_date: data?.date || "-",
      billing_time: data?.time || "-",
      uhid: data?.patient?.uhid || "-",
      dateTime: data?.createdAt || "-",
      address: data?.patient?.address?.address || "-",
      patientName:
        `${data?.patient?.name_suffix} ${data?.patient?.first_name} ${data?.patient?.last_name}` ||
        "-",
      mobile: data?.patient?.address?.mobile || "-",
      age: `${ageCalculator(data?.patient?.dob) || 0}Y`,
      gender: data?.patient?.gender || "-",
      department: data?.patient?.department?.department || "-",
      doctor: data?.patient?.consultant?.name || "-",
      sponsor: data?.patient?.sponsor?.name || "-",
      services: services, // Services updated with service_name
      total_amt: data?.total_amt || "0",
      net_amt: data?.net_amt || "0",
      service_disc: service_discount || "0", // Add the total service discount here
      total_recpt: data?.total_recpt || "0",
      rec_amt_1: data?.rec_amt_1 || "0",
      rec_amt_2: data?.rec_amt_2 || "0",
      pay_mode: data?.pay_mode || "0",
      disc_amt: data?.disc_amt || "0",
      balance_amt: data?.balance_amt || "0",
      consultant: {
        ...data?.consultantDetail,
        doctor: data?.consultantDetail?.doctor?.name || "-",
      },
    };

    // Send the response with the populated result
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get IPD Billing Print details");
  }
};

exports.getIndoorRegisterationPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const [data] = await IndoorRegisterationModel.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "op_no",
          foreignField: "op_no",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant_detail.doctor",
          foreignField: "_id",
          as: "consultant_detail.doctor",
        },
      },
      { $unwind: "$consultant_detail.doctor" },
      {
        $lookup: {
          from: "departments",
          localField: "consultant_detail.department",
          foreignField: "_id",
          as: "consultant_detail.department",
        },
      },
      { $unwind: "$consultant_detail.department" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "consultant_detail.referred_by",
          foreignField: "_id",
          as: "consultant_detail.referred_by",
        },
      },
      { $unwind: "$consultant_detail.referred_by" },
      {
        $lookup: {
          from: "roommasters",
          localField: "consultant_detail.room",
          foreignField: "_id",
          as: "consultant_detail.room",
        },
      },
      { $unwind: "$consultant_detail.room" },
      {
        $lookup: {
          from: "wardmasters",
          localField: "consultant_detail.room.ward",
          foreignField: "_id",
          as: "consultant_detail.room.ward",
        },
      },
      { $unwind: "$consultant_detail.room.ward" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "relationmasters",
          localField: "patient.guardian_type",
          foreignField: "_id",
          as: "patient.guardian_type",
        },
      },
      {
        $lookup: {
          from: "admissiontypes",
          localField: "adm_type",
          foreignField: "_id",
          as: "adm_type",
        },
      },
      { $unwind: "$adm_type" },
      {
        $project: {
          uhid: 1,
          createdAt: 1,
          date: 1,
          time: 1,
          ipd_no: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            sponsor: { name: 1 },
            address: { address: 1, mobile: 1 },
            dob: 1,
            gender: 1,
            guardian_name: 1,
            guardian_type: 1,
          },
          adm_type: {
            admission_type: 1,
          },
          care_taker: 1,
          consultant_detail: {
            bed_no: 1,
            doctor: { name: 1 },
            referred_by: { referral_name: 1 },
            department: { department: 1 },
            room: {
              room_no: 1,
              ward: {
                name: 1,
              },
            },
          },
        },
      },
    ]);
    const result = data
      ? {
        ...data,
        patient: {
          ...data.patient,
          age: `${ageCalculator(data?.patient?.dob)}Y`,
        },
      }
      : {};
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Indoor Registeration Print details");
  }
};

exports.getIndoorRegisterationPrint1 = async (req, res) => {
  try {
    const { refId } = req.query;
    const [data] = await IndoorRegisterationModel.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "op_no",
          foreignField: "op_no",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant_detail.doctor",
          foreignField: "_id",
          as: "consultant_detail.doctor",
        },
      },
      { $unwind: "$consultant_detail.doctor" },
      {
        $lookup: {
          from: "departments",
          localField: "consultant_detail.department",
          foreignField: "_id",
          as: "consultant_detail.department",
        },
      },
      { $unwind: "$consultant_detail.department" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "consultant_detail.referred_by",
          foreignField: "_id",
          as: "consultant_detail.referred_by",
        },
      },
      { $unwind: "$consultant_detail.referred_by" },
      {
        $lookup: {
          from: "roommasters",
          localField: "consultant_detail.room",
          foreignField: "_id",
          as: "consultant_detail.room",
        },
      },
      { $unwind: "$consultant_detail.room" },
      {
        $lookup: {
          from: "wardmasters",
          localField: "consultant_detail.room.ward",
          foreignField: "_id",
          as: "consultant_detail.room.ward",
        },
      },
      { $unwind: "$consultant_detail.room.ward" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "relationmasters",
          localField: "patient.guardian_type",
          foreignField: "_id",
          as: "patient.guardian_type",
        },
      },
      {
        $project: {
          uhid: 1,
          createdAt: 1,
          date: 1,
          time: 1,
          ipd_no: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            sponsor: { name: 1 },
            address: { address: 1, mobile: 1 },
            dob: 1,
            gender: 1,
            guardian_name: 1,
            guardian_type: 1,
          },
          adm_type: 1,
          consultant_detail: {
            bed_no: 1,
            doctor: { name: 1 },
            referred_by: { referral_name: 1 },
            department: { department: 1 },
            room: {
              room_no: 1,
              ward: {
                name: 1,
              },
            },
          },
        },
      },
    ]);
    const result = data
      ? {
        ...data,
        patient: {
          ...data.patient,
          age: `${ageCalculator(data?.patient?.dob)}Y`,
        },
      }
      : {};
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Indoor Registeration Print details");
  }
};

exports.getIndoorRegisterationLabelPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const [data] = await IndoorRegisterationModel.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant_detail.doctor",
          foreignField: "_id",
          as: "consultant_detail.doctor",
        },
      },
      { $unwind: "$consultant_detail.doctor" },
      {
        $lookup: {
          from: "departments",
          localField: "consultant_detail.department",
          foreignField: "_id",
          as: "consultant_detail.department",
        },
      },
      { $unwind: "$consultant_detail.department" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "consultant_detail.referred_by",
          foreignField: "_id",
          as: "consultant_detail.referred_by",
        },
      },
      { $unwind: "$consultant_detail.referred_by" },
      {
        $lookup: {
          from: "roommasters",
          localField: "consultant_detail.room",
          foreignField: "_id",
          as: "consultant_detail.room",
        },
      },
      { $unwind: "$consultant_detail.room" },
      {
        $lookup: {
          from: "wardmasters",
          localField: "consultant_detail.room.ward",
          foreignField: "_id",
          as: "consultant_detail.room.ward",
        },
      },
      { $unwind: "$consultant_detail.room.ward" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "relationmasters",
          localField: "patient.guardian_type",
          foreignField: "_id",
          as: "patient.guardian_type",
        },
      },
      {
        $project: {
          uhid: 1,
          createdAt: 1,
          date: 1,
          time: 1,
          ipd_no: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            sponsor: { name: 1 },
            address: { address: 1, mobile: 1 },
            dob: 1,
            gender: 1,
            guardian_name: 1,
            guardian_type: 1,
          },
          adm_type: 1,
          consultant_detail: {
            bed_no: 1,
            doctor: { name: 1 },
            referred_by: { referral_name: 1 },
            department: { department: 1 },
            room: {
              room_no: 1,
              ward: {
                name: 1,
              },
            },
          },
        },
      },
    ]);
    const result = data
      ? {
        ...data,
        patient: {
          ...data.patient,
          age: `${ageCalculator(data?.patient?.dob)}Y`,
        },
      }
      : {};
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Indoor Registeration Print details");
  }
};


exports.getCollectionSummaryPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };
    if (filterObj?.user && filterObj.user !== "all") {
      condition.createdBy = filterObj.user.trim();
    }
    if (filterObj?.from_date) {
      // const date = new Date(filterObj.from_date);
      const today = getMidnightInIST(filterObj.from_date);
      const date = today instanceof Date ? today : new Date(today);

      condition.date = { $gte: date };
    }
    if (filterObj?.to_date) {
      const today = getEndnightInIST(filterObj.to_date);
      const date = today instanceof Date ? today : new Date(today);

      if (condition.date) {
        condition.date["$lte"] = date;
      } else {
        condition.date = { $lte: date };
      }
    }
    if (
      filterObj.report !== "bill_wise_collection" &&
      filterObj.report !== "ref-by-collection"
    ) {
      res.status(200).json({ success: true, data: {} });
      return;
    }
    const patientRegisterationData = await PatientRegisterationModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant",
          foreignField: "_id",
          as: "consultant",
        },
      },
      { $unwind: "$consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsor",
        },
      },
      { $unwind: "$sponsor" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "ref_by",
          foreignField: "_id",
          as: "refby",
        },
      },
      { $unwind: "$refby" },

      {
        $project: {
          date: 1,
          createdAt: 1,
          createdBy: 1,
          op_no: 1,
          first_name: 1,
          last_name: 1,
          name_suffix: 1,
          uhid: 1,
          adm_no_date: 1,
          payment_mode: 1,
          chq_card_no: 1,
          consultant: { name: 1 },
          sponsor: { name: 1 },
          refby: { referral_name: 1 },
          reg: 1,
          disc: 1,
          recd: 1,
          bal: 1,
        },
      },
    ]);
    const opdData = {
      data: patientRegisterationData,
      stats: {
        bill_amt: 0,
        disc_amt: 0,
        recd_amt: 0,
        bal_amt: 0,
        recd_amt_cash: 0,
        recd_amt_bank: 0,
        recd_amt_credit: 0,
        recd_amt_both: 0,
      },
    };
    patientRegisterationData.forEach(
      ({ reg, disc, recd, bal, payment_mode }) => {
        opdData.stats.bill_amt += reg;
        opdData.stats.bal_amt += bal;
        opdData.stats.disc_amt += disc;
        opdData.stats.recd_amt += recd;

        if (payment_mode === "CASH") {
          opdData.stats.recd_amt_cash += recd;
        } else if (payment_mode === "Bank") {
          opdData.stats.recd_amt_bank += recd;
        } else if (payment_mode === "Credit") {
          opdData.stats.recd_amt_credit += reg;
        } else if (payment_mode === "Both") {
          opdData.stats.recd_amt_both += recd;
        }
      }
    );

    const opdBilling = await OpdBillingModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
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
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "patient.ref_by",
          foreignField: "_id",
          as: "patient.ref_by",
        },
      },
      { $unwind: "$patient.ref_by" },
      {
        $lookup: {
          from: "servicemasters", // Assuming services collection
          localField: "service_items.service", // Field in service_items array to match
          foreignField: "_id", // Foreign field in services collection
          as: "service_details", // Store matched service details in this field
        },
      },

      // Lookup for listestmasters (listestmasters collection)
      {
        $lookup: {
          from: "listestmasters", // Assuming listestmasters collection
          localField: "service_items.service", // Field in service_items to match
          foreignField: "_id", // Foreign field in listestmasters collection
          as: "listestmaster_details", // Store matched listestmasters details
        },
      },

      {
        $addFields: {
          combinedServiceDetails: {
            $map: {
              input: "$service_items", // Loop through service_items array
              as: "item",
              in: {
                $let: {
                  vars: {
                    serviceDetail: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$service_details",
                            as: "service",
                            cond: { $eq: ["$$service._id", "$$item.service"] },
                          },
                        },
                        0,
                      ],
                    },
                    listestmasterDetail: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$listestmaster_details",
                            as: "list",
                            cond: { $eq: ["$$list._id", "$$item.service"] },
                          },
                        },
                        0,
                      ],
                    },
                  },
                  in: {
                    $cond: {
                      if: { $ifNull: ["$$serviceDetail.service_name", false] },
                      then: {
                        // If service name found, return both service_name and _id
                        service_name: "$$serviceDetail.service_name",
                        _id: "$$serviceDetail._id",
                      },
                      else: {
                        // Otherwise return test_name and _id from listestmasters
                        service_name: "$$listestmasterDetail.test_name",
                        _id: "$$listestmasterDetail._id",
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      {
        $project: {
          date: 1,
          createdAt: 1,
          createdBy: 1,
          uhid: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          total_recd: 1,
          disc_amt: 1,
          total_amt: 1,
          service_items: 1,
          pay_mode_1: 1,
          pay_mode_2: 1,
          rec_amt_1: 1,
          rec_amt_2: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            adm_no_date: 1,
            last_name: 1,
            consultant: {
              name: 1,
            },
            sponsor: { name: 1 },
            ref_by: { referral_name: 1 },
          },
          combinedServiceDetails: 1, // The combined result of services or tests
        },
      },
    ]);

    const opdBillingData = {
      data: opdBilling,
      stats: {
        bill_amt: 0,
        disc_amt: 0,
        recd_amt: 0,
        bal_amt: 0,
        recd_amt_cash: 0,
        recd_amt_bank: 0,
        recd_amt_credit: 0,
        recd_amt_both: 0,
      },
    };

    opdBilling.forEach((data) => {
      // Sum up the general values
      opdBillingData.stats.bal_amt += data.balance_amt;
      opdBillingData.stats.disc_amt += data.disc_amt;
      opdBillingData.stats.bill_amt += data.total_amt;
      opdBillingData.stats.recd_amt += data.total_recd;

      // Categorize recd_amt by payment_mode
      if (data.pay_mode === "CASH") {
        opdBillingData.stats.recd_amt_cash += data.total_recd;
      } else if (data.pay_mode === "Bank") {
        opdBillingData.stats.recd_amt_bank += data.total_recd;
      } else if (data.pay_mode === "Credit") {
        opdBillingData.stats.recd_amt_credit += data.total_amt;
      } else if (data.pay_mode === "Both") {
        opdBillingData.stats.recd_amt_both += data.total_recd;
      }
    });
    const receiptVoucherList = await ReceiptVoucherModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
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
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "patient.ref_by",
          foreignField: "_id",
          as: "patient.refby",
        },
      },
      { $unwind: "$patient.refby" },
      {
        $project: {
          createdAt: 1,
          createdBy: 1,
          date: 1,
          payment_mode: 1,
          received_amount: 1,
          ipd_no: 1,
          patient: {
            uhid: 1,
            adm_no_date: 1,
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            consultant: { name: 1 },
            sponsor: { name: 1 },
            refby: { referral_name: 1 },
          },
        },
      },
    ]);

    const receiptVoucherData = {
      data: receiptVoucherList,
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };

    receiptVoucherList.forEach((data) => {
      receiptVoucherData.stats.recd_amt += data.received_amount;
    });

    const paymentRefundList = await PaymentRefundModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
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
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "patient.ref_by",
          foreignField: "_id",
          as: "patient.refby",
        },
      },
      { $unwind: "$patient.refby" },
      {
        $project: {
          date: 1,
          createdAt: 1,
          createdBy: 1,
          payment_mode: 1,
          amount: 1,
          ipd_no: 1,
          patient: {
            uhid: 1,
            adm_no_date: 1,
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            consultant: { name: 1 },
            sponsor: { name: 1 },
            refby: { referral_name: 1 },
          },
        },
      },
    ]);
    console.log();
    const paymentRefundData = {
      data: paymentRefundList,
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };
    paymentRefundList.forEach((data) => {
      paymentRefundData.stats.recd_amt += data.amount;
    });

    const indoorServiceList = await IndoorServiceModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
        },
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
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
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "patient.ref_by",
          foreignField: "_id",
          as: "patient.refby",
        },
      },
      { $unwind: "$patient.refby" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "serviceDetails",
        },
      },
      // Lookup for test details from listestmasters
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "testDetails",
        },
      },
      // Combine both serviceDetails and testDetails arrays into one array
      {
        $addFields: {
          combinedServiceDetails: {
            $concatArrays: [
              {
                $map: {
                  input: "$serviceDetails",
                  as: "service",
                  in: {
                    _id: "$$service._id",
                    service_name: "$$service.service_name", // Modify to include only necessary fields
                  },
                },
              },
              {
                $map: {
                  input: "$testDetails",
                  as: "test",
                  in: {
                    _id: "$$test._id",
                    test_name: "$$test.test_name", // Modify to include only necessary fields
                  },
                },
              },
            ],
          },
        },
      },
      {
        $project: {
          date: 1,
          ipd_no: 1,
          billing_date: 1,
          createdBy: 1,
          createdAt: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          total_recd: 1,
          disc_amt: 1,
          service_items: 1,
          total_amt: 1,
          pay_mode_1: 1,
          pay_mode_2: 1,
          rec_amt_1: 1,
          rec_amt_2: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            uhid: 1,
            consultant: { name: 1 },
            sponsor: { name: 1 },
            refby: { referral_name: 1 },
          },
          combinedServiceDetails: 1,
        },
      },
    ]);

    const indoorServiceData = {
      data: indoorServiceList,
      stats: {
        bill_amt: 0,
        disc_amt: 0,
        recd_amt: 0,
        bal_amt: 0,
        recd_amt_cash: 0,
        recd_amt_bank: 0,
        recd_amt_credit: 0,
        recd_amt_both: 0,
      },
    };

    indoorServiceList.forEach((data) => {
      indoorServiceData.stats.bal_amt += data.balance_amt;
      indoorServiceData.stats.disc_amt += data.disc_amt;
      indoorServiceData.stats.bill_amt += data.total_amt;
      indoorServiceData.stats.recd_amt += data.total_recd;

      if (data.pay_mode === "CASH") {
        indoorServiceData.stats.recd_amt_cash += data.total_recd;
      } else if (data.pay_mode === "Bank") {
        indoorServiceData.stats.recd_amt_bank += data.total_recd;
      } else if (data.pay_mode === "Credit") {
        indoorServiceData.stats.recd_amt_credit += data.total_amt;
      } else if (data.pay_mode === "Both") {
        indoorServiceData.stats.recd_amt_both += data.total_recd;
      }
    });

    res.status(200).json({
      success: true,
      data: {
        opdData,
        opdBillingData,
        receiptVoucherData,
        indoorServiceData,
        paymentRefundData,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Collection Summary Print Details");
  }
};




exports.getRegistrationRegisterPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    let filterObj;
    try {
      filterObj = JSON.parse(refId);
    } catch (e) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid refId format" });
    }
    const condition = { status: "active" };
    if (filterObj.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      condition.date = { $gte: fromDate };
    }
    if (filterObj.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      condition.date = condition.date || {};
      condition.date.$lte = toDate;
    }
    const patientRegisterationData = await PatientRegisterationModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant",
          foreignField: "_id",
          as: "consultant",
        },
      },
      { $unwind: "$consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsor",
        },
      },
      { $unwind: "$sponsor" },
      {
        $lookup: {
          from: "states",
          localField: "address.state",
          foreignField: "_id",
          as: "state",
        },
      },
      { $unwind: "$state" },
      {
        $lookup: {
          from: "cities",
          localField: "address.city",
          foreignField: "_id",
          as: "city",
        },
      },
      { $unwind: "$city" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "ref_by",
          foreignField: "_id",
          as: "ref_by",
        },
      },
      { $unwind: { path: "$ref_by", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          date: 1,
          time: 1,
          createdAt: 1,
          createdBy: 1,
          op_no: 1,
          first_name: 1,
          last_name: 1,
          name_suffix: 1,
          uhid: 1,
          address: 1,
          payment_mode: 1,
          ref_by: "$ref_by.referral_name",
          chq_card_no: 1,
          consultant: { name: 1 },
          sponsor: { name: 1 },
          state: 1,
          city: 1,
          mobile_no: 1,
          reg: 1,
          disc: 1,
          recd: 1,
          bal: 1,
        },
      },
    ]);

    const opdData = {
      data: patientRegisterationData,
    };

    res.status(200).json({ success: true, data: { opdData } });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to get Registration Register Print Details");
  }
};

exports.getConsultantWiseOpdReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = {};
    if (filterObj.consultant && filterObj.consultant !== "all") {
      condition._id = new ObjectId(filterObj.consultant);
    }
    const dateCondition = {};
    if (filterObj.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      dateCondition.$gte = fromDate;
    }
    if (filterObj.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      dateCondition.$lte = toDate;
    }
    const matchCondition = { ...condition };
    if (Object.keys(dateCondition).length > 0) {
      matchCondition["opd.date"] = dateCondition;
    }

    const doctorList = await DoctorModel.aggregate([
      {
        $lookup: {
          from: "patientregisterations",
          localField: "_id",
          foreignField: "consultant",
          as: "opd",
        },
      },
      { $unwind: "$opd" },
      { $match: { "opd.status": "active" } },
      {
        $match: matchCondition,
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "opd.sponsor",
          foreignField: "_id",
          as: "opd.sponsor",
        },
      },
      { $unwind: "$opd.sponsor" },
      {
        $project: {
          name: 1,
          opd: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            op_no: 1,
            dob: 1,
            createdAt: 1,
            date: 1,
            total: 1,
            reg: 1,
            disc: 1,
            sponsor: { name: 1 },
          },
        },
      },
    ]);

    res.status(200).json({ success: true, data: doctorList });
  } catch (err) {
    console.log(err);
    res
      .status(400)
      .send("Failed to get Consultant Wise Opd Report Print Details");
  }
};

exports.getDepartmentWiseOpdReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    console.log(refId);
    const filterObj = JSON.parse(refId);
    const condition = {};

    if (filterObj.department && filterObj.department !== "all") {
      condition._id = new ObjectId(filterObj.department);
    }

    const dateCondition = {};
    if (filterObj.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      dateCondition.$gte = fromDate;
    }

    if (filterObj.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      dateCondition.$lte = toDate;
    }

    if (Object.keys(dateCondition).length > 0) {
      condition["opd.date"] = dateCondition;
    }

    const Report = await DepartmentModel.aggregate([
      {
        $lookup: {
          from: "patientregisterations",
          localField: "_id",
          foreignField: "department",
          as: "opd",
        },
      },
      { $unwind: "$opd" },
      { $match: { "opd.status": "active" } },
      {
        $match: condition,
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "opd.sponsor",
          foreignField: "_id",
          as: "opd.sponsor",
        },
      },
      { $unwind: "$opd.sponsor" },
      {
        $lookup: {
          from: "departments",
          localField: "opd.department",
          foreignField: "_id",
          as: "opd.department",
        },
      },
      { $unwind: "$opd.department" },
      {
        $project: {
          name: 1,
          opd: {
            createdAt: 1,
            date: 1,
            uhid: 1,
            visit_no: 1,
            guardian_name: 1,
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            op_no: 1,
            address: 1,
            dob: 1,
            gender: 1,
            department: { department: 1 },
            total: 1,
            reg: 1,
            disc: 1,
            sponsor: { name: 1 },
          },
        },
      },
    ]);

    res.status(200).json({ success: true, data: Report });
  } catch (err) {
    console.log(err);
    res
      .status(400)
      .send("Failed to get Department Wise Opd Report Print Details");
  }
};

exports.getSponsorWiseOpdReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    console.log(refId);
    const filterObj = JSON.parse(refId);
    const condition = {};

    if (filterObj.sponsor && filterObj.sponsor !== "all") {
      condition._id = new ObjectId(filterObj.sponsor);
    }

    if (filterObj.from_date || filterObj.to_date) {
      condition["opd.date"] = {};
    }

    if (filterObj.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      condition["opd.date"].$gte = fromDate;
    }

    if (filterObj.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      condition["opd.date"].$lte = toDate;
    }

    const Report = await SponsorModel.aggregate([
      {
        $lookup: {
          from: "patientregisterations",
          localField: "_id",
          foreignField: "sponsor",
          as: "opd",
        },
      },
      { $unwind: "$opd" },
      { $match: { "opd.status": "active" } },
      {
        $match: condition,
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "opd.sponsor",
          foreignField: "_id",
          as: "opd.sponsor",
        },
      },
      { $unwind: "$opd.sponsor" },
      {
        $lookup: {
          from: "doctors",
          localField: "opd.consultant",
          foreignField: "_id",
          as: "opd.consultant",
        },
      },
      { $unwind: "$opd.consultant" },
      {
        $lookup: {
          from: "opdtypes",
          localField: "opd.opd_type",
          foreignField: "_id",
          as: "opd.opd_type",
        },
      },
      { $unwind: "$opd.opd_type" },
      {
        $project: {
          name: 1,
          opd: {
            createdAt: 1,
            date: 1,
            opd_type: 1,
            uhid: 1,
            visit_no: 1,
            guardian_name: 1,
            consultant: 1,
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            op_no: 1,
            address: 1,
            dob: 1,
            gender: 1,
            total: 1,
            reg: 1,
            disc: 1,
            sponsor: { name: 1 },
          },
        },
      },
    ]);

    res.status(200).json({ success: true, data: Report });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Sponsor Wise Opd Report Print Details");
  }
};

exports.getOpdPatientLedgerPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    console.log(refId);
    const filterObj = JSON.parse(refId);
    const condition = {};

    if (filterObj.uhid && filterObj.uhid !== "all") {
      condition["opd.uhid"] = filterObj.uhid;
    }

    if (filterObj.from_date || filterObj.to_date) {
      condition["opd.date"] = {};
    }

    if (filterObj.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      condition["opd.date"].$gte = fromDate;
    }

    if (filterObj.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      condition["opd.date"].$lte = toDate;
    }

    const Report = await SponsorModel.aggregate([
      {
        $lookup: {
          from: "patientregisterations",
          localField: "_id",
          foreignField: "sponsor",
          as: "opd",
        },
      },
      { $unwind: "$opd" },
      { $match: { "opd.status": "active" } },
      {
        $match: condition,
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "opd.sponsor",
          foreignField: "_id",
          as: "opd.sponsor",
        },
      },
      { $unwind: "$opd.sponsor" },
      {
        $lookup: {
          from: "doctors",
          localField: "opd.consultant",
          foreignField: "_id",
          as: "opd.consultant",
        },
      },
      {
        $unwind: { path: "$opd.consultant", preserveNullAndEmptyArrays: true },
      },
      {
        $lookup: {
          from: "opdbillings",
          localField: "opd.uhid",
          foreignField: "uhid",
          as: "billing_details",
        },
      },
      {
        $unwind: { path: "$billing_details", preserveNullAndEmptyArrays: true },
      },
      {
        $unwind: {
          path: "$billing_details.service_items",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "servicemasters",
          localField: "billing_details.service_items.service",
          foreignField: "_id",
          as: "service_from_servicemasters",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "billing_details.service_items.service",
          foreignField: "_id",
          as: "service_from_listestmasters",
        },
      },
      {
        $addFields: {
          "billing_details.service_items.service_name": {
            $cond: {
              if: { $gt: [{ $size: "$service_from_servicemasters" }, 0] },
              then: {
                $arrayElemAt: ["$service_from_servicemasters.service_name", 0],
              },
              else: {
                $arrayElemAt: ["$service_from_listestmasters.test_name", 0],
              },
            },
          },
        },
      },
      {
        $group: {
          _id: "$_id",
          name: { $first: "$name" },
          opd: { $first: "$opd" },
          billing_details: { $push: "$billing_details" },
        },
      },
      {
        $project: {
          name: 1,
          opd: {
            createdAt: 1,
            date: 1,
            opd_type: 1,
            uhid: 1,
            visit_no: 1,
            guardian_name: 1,
            consultant: 1,
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            op_no: 1,
            address: 1,
            dob: 1,
            gender: 1,
            total: 1,
            reg: 1,
            disc: 1,
            sponsor: { name: 1 },
          },
          billing_details: 1,
        },
      },
    ]);

    res.status(200).json({ success: true, data: Report });
  } catch (err) {
    console.log(err);
    res
      .status(400)
      .send("Failed to get Opd Patient Ledger Report Print Details");
  }
};

exports.getDuePaymentRegisterReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    console.log(refId);
    const filterObj = JSON.parse(refId);
    const condition = {};

    if (filterObj.sponsor && filterObj.sponsor !== "all") {
      condition["opd.sponsor"] = filterObj.sponsor;
    }

    if (filterObj.from_date || filterObj.to_date) {
      condition["opd.createdAt"] = {};
    }

    if (filterObj.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      condition["opd.createdAt"].$gte = fromDate;
    }

    if (filterObj.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      condition["opd.createdAt"].$lte = toDate;
    }

    const Report = await SponsorModel.aggregate([
      {
        $lookup: {
          from: "patientregisterations",
          localField: "_id",
          foreignField: "sponsor",
          as: "opd",
        },
      },
      { $unwind: "$opd" },
      { $match: { "opd.status": "active" } },
      {
        $match: condition,
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "opd.sponsor",
          foreignField: "_id",
          as: "opd.sponsor",
        },
      },
      { $unwind: "$opd.sponsor" },
      {
        $lookup: {
          from: "doctors",
          localField: "opd.consultant",
          foreignField: "_id",
          as: "opd.consultant",
        },
      },
      { $unwind: "$opd.consultant" },
      {
        $lookup: {
          from: "opdbillings",
          localField: "opd.uhid",
          foreignField: "uhid",
          as: "billing_details",
        },
      },
      {
        $project: {
          name: 1,
          opd: {
            createdAt: 1,
            opd_type: 1,
            uhid: 1,
            visit_no: 1,
            guardian_name: 1,
            consultant: 1,
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            op_no: 1,
            address: 1,
            dob: 1,
            gender: 1,
            total: 1,
            reg: 1,
            disc: 1,
            sponsor: { name: 1 },
          },
          billing_details: {
            bill_no: 1,
            bill_type: 1,
            pay_mode: 1,
            net_amt: 1,
            total_amt: 1,
            total_recpt: 1,
            service_items: 1,
            createdAt: 1,
          },
        },
      },
      {
        $addFields: {
          hasBillingDetails: { $gt: [{ $size: "$billing_details" }, 0] },
        },
      },
      {
        $match: {
          hasBillingDetails: true,
        },
      },
    ]);

    res.status(200).json({ success: true, data: Report });
  } catch (err) {
    console.log(err);
    res
      .status(400)
      .send("Failed to get Opd Patient Ledger Report Print Details");
  }
};

exports.getIndoorbillmanagementPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");

    const [data] = await IndoorServiceModel.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "receiptvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "receiptVouchers",
        },
      },
      {
        $lookup: {
          from: "paymentrefundvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "paymentRefundVouchers",
        },
      },
      {
        $lookup: {
          from: "indoorservices",
          let: { ipd_no: "$ipd_no" }, // Passing the ipd_no to the lookup
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$ipd_no", "$$ipd_no"] }, // Matching the ipd_no
                status: "active", // Filter out inactive services
              },
            },
          ],
          as: "indoorService",
        },
      },
      {
        $lookup: {
          from: "doctors",
          localField: "indoorRegisteration.consultant_detail.doctor",
          foreignField: "_id",
          as: "consultantDetail.doctor",
        },
      },
      {
        $unwind: {
          path: "$consultantDetail.doctor",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "roommasters",
          localField: "indoorRegisteration.consultant_detail.room",
          foreignField: "_id",
          as: "roomDetails",
        },
      },
      { $unwind: { path: "$roomDetails", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "wardmasters",
          localField: "roomDetails.ward",
          foreignField: "_id",
          as: "wardDetails",
        },
      },
      { $unwind: { path: "$wardDetails", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "wardmasters",
          localField: "roomChargeTracker.ward_id",
          foreignField: "_id",
          as: "wardDetailss",
        },
      },
      { $unwind: { path: "$wardDetailss", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "finalbills",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "finalbills",
        },
      },
      { $unwind: { path: "$finalbills", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "finalbills",
          let: { ipd_no: "$ipd_no" },
          pipeline: [
            { $match: { $expr: { $eq: ["$ipd_no", "$$ipd_no"] } } },
            { $project: { bill_no: 1, bill_date: 1, bill_time: 1 } },
          ],
          as: "finalBillMatch",
        },
      },
      {
        $lookup: {
          from: "patientdischarges",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "patientDischarge",
        },
      },
      {
        $unwind: {
          path: "$patientDischarge",
          preserveNullAndEmptyArrays: true,
        },
      },

      {
        $addFields: {
          billLabel: {
            $cond: {
              if: { $gt: [{ $size: "$finalBillMatch" }, 0] },
              then: "Final Bill",
              else: "Provisional Bill",
            },
          },
          finalBillDate: { $arrayElemAt: ["$finalBillMatch.bill_date", 0] },
          finalBillTime: { $arrayElemAt: ["$finalBillMatch.bill_time", 0] },
          finalBillNo: { $arrayElemAt: ["$finalBillMatch.bill_no", 0] },
        },
      },
    ]);
    // Calculate total room charges
    const admissionDate = new Date(data?.indoorRegisteration?.date);
    const dischargeDate = new Date(data?.patientDischarge?.date);
    const roomCharge = data?.roomDetails?.charge || 0; // Assuming charge is a field in roomDetails
    const currentDate = new Date();
    let diffTime;
    if (dischargeDate) {
      diffTime = dischargeDate - admissionDate;
    } else {
      diffTime = currentDate - admissionDate;
    }
    const admitted_days = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    const totalRoomCharge = admitted_days * roomCharge;
    data.admitted_days = admitted_days;
    data.totalRoomCharge = totalRoomCharge;
    const serviceIds = data.indoorService.flatMap((item) =>
      item.service_items.map((serviceItem) => serviceItem.service)
    );
    const servicesFromList = await ListestMastersModel.find({
      _id: { $in: serviceIds },
    }).populate("sub_group");

    const servicesFromMaster = await ServiceMastersModel.find({
      _id: { $in: serviceIds },
    }).populate("sub_group");
    const serviceNames = {};
    const subGroups = {};
    servicesFromList.forEach((service) => {
      serviceNames[service._id.toString()] = service.test_name;
      subGroups[service._id.toString()] = service.sub_group.sub_group;
    });

    servicesFromMaster.forEach((service) => {
      serviceNames[service._id.toString()] = service.service_name;
      subGroups[service._id.toString()] = service.sub_group.subgroupname;
    });

    const services = data.indoorService.map((item) => {
      return {
        ...item,
        service_items: item.service_items.map((serviceItem) => {
          const serviceName = serviceNames[serviceItem.service] || "-";
          const serviceSubGroup = subGroups[serviceItem.service] || "-";

          return {
            ...serviceItem,
            service_name: serviceName,
            sub_group_name: serviceSubGroup,
          };
        }),
      };
    });
    const result = {
      finalBillNo: data?.finalBillNo || "-",
      billing_date: data?.finalbills?.date || Date.now(),
      admission_date: data?.indoorRegisteration?.date || "-",
      admission_time: data?.indoorRegisteration?.time || "-",
      roomChargeTracker: data?.indoorRegisteration?.roomChargeTracker || [],
      uhid: data?.patient?.uhid || "-",
      ipd_no: data?.ipd_no || "-",
      dateTime: data?.finalBillDate || "-",
      billTime: data?.finalBillTime || data?.time || "-",
      address: data?.patient?.address?.address || "-",
      patientName:
        `${data?.patient?.name_suffix} ${data?.patient?.first_name} ${data?.patient?.last_name}` ||
        "-",
      mobile: data?.patient?.address?.mobile || "-",
      age: `${ageCalculator(data?.patient?.dob) || 0}Y`,
      gender: data?.patient?.gender || "-",
      department: data?.patient?.department?.department || "-",
      doctor: data?.patient?.consultant?.name || "-",
      sponsor: data?.patient?.sponsor?.name || "-",
      // services: services, // Updated with service_name
      total_amt: data?.total_amt || "0",
      net_amt: data?.net_amt || "0",
      service_disc: data?.service_disc || "0",
      total_recpt: data?.total_recpt || "0",
      pay_mode: data?.pay_mode || "0",
      disc_amt: data?.disc_amt || "0",
      balance_amt: data?.balance_amt || "0",
      totalRoomCharge, // Add total room charges here
      qty: admitted_days, // Total number of days admitted
      rate: roomCharge, // Room charge rate
      receiptVouchers: data?.receiptVouchers || [],
      paymentRefundVouchers: data?.paymentRefundVouchers || [],
      indoorService: services || [],
      consultantDetail: data?.indoorRegisteration?.consultant_detail || [],
      ward: data?.wardDetails?.name,
      consultant: {
        ...data?.consultantDetail,
        doctor: data?.consultantDetail?.doctor?.name || "-",
      },
      dischargeDate: data?.patientDischarge?.date || "-",
      dischargeTime: data?.patientDischarge?.time || "-",
      billLabel: data?.billLabel || "Provisional Bill",
    };

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Indoor Billing Management details");
  }
};

exports.getPatientDischargePrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");
    // Fetch the patient discharge data by refId
    const dischargeData = await PatientDischargeModel.findOne({ _id: refId });
    if (!dischargeData) throw new Error("Patient discharge data not found");
    // Fetch the patient registration data by uhid
    const registrationData = await PatientRegisterationModel.findOne({
      uhid: dischargeData.uhid,
    })
      .populate("opd_type")
      .populate("department")
      .populate("consultant")
      .populate("sponsor");
    if (!registrationData)
      throw new Error("Patient registration data not found");
    // Fetch the indoor registration data by ipd_no
    const [indoorData] = await IndoorRegisterationModel.aggregate([
      { $match: { ipd_no: dischargeData.ipd_no, status: "active" } },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant_detail.doctor",
          foreignField: "_id",
          as: "consultant_detail.doctor",
        },
      },
      { $unwind: "$consultant_detail.doctor" },
      {
        $lookup: {
          from: "departments",
          localField: "consultant_detail.department",
          foreignField: "_id",
          as: "consultant_detail.department",
        },
      },
      { $unwind: "$consultant_detail.department" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "consultant_detail.referred_by",
          foreignField: "_id",
          as: "consultant_detail.referred_by",
        },
      },
      { $unwind: "$consultant_detail.referred_by" },
      {
        $lookup: {
          from: "roommasters",
          localField: "consultant_detail.room",
          foreignField: "_id",
          as: "consultant_detail.room",
        },
      },
      { $unwind: "$consultant_detail.room" },
      {
        $lookup: {
          from: "wardmasters",
          localField: "consultant_detail.room.ward",
          foreignField: "_id",
          as: "consultant_detail.room.ward",
        },
      },
      { $unwind: "$consultant_detail.room.ward" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "relationmasters",
          localField: "patient.guardian_type",
          foreignField: "_id",
          as: "patient.guardian_type",
        },
      },
      {
        $project: {
          uhid: 1,
          createdAt: 1,
          date: 1,
          time: 1,
          ipd_no: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            sponsor: { name: 1 },
            address: { address: 1, mobile: 1 },
            dob: 1,
            gender: 1,
            guardian_name: 1,
            guardian_type: 1,
          },
          adm_type: 1,
          consultant_detail: {
            bed_no: 1,
            doctor: { name: 1 },
            referred_by: { referral_name: 1 },
            department: { department: 1 },
            room: {
              room_no: 1,
              ward: {
                name: 1,
              },
            },
          },
        },
      },
    ]);
    if (!indoorData) throw new Error("Indoor registration data not found");
    // Combine data from all collections
    const result = {
      // Discharge data
      uhid: dischargeData.uhid,
      ipd_no: dischargeData.ipd_no,
      dischargeDate: dischargeData.date,
      dischargeTime: dischargeData.time,
      // Registration data
      gender: registrationData.gender,
      name: `${registrationData.name_suffix} ${registrationData.first_name} ${registrationData.last_name}`,
      address: registrationData.address?.address || "-",
      age: `${ageCalculator(registrationData.dob)}`,
      department: registrationData.department?.department || "-",
      consultant: registrationData.consultant?.name || "-",
      sponsor: registrationData.sponsor?.name || "-",
      mobile: registrationData.address?.mobile || "-",
      // Indoor registration data
      bed_no: indoorData.consultant_detail.bed_no,
      room_no: indoorData.consultant_detail.room.room_no,
      ward_name: indoorData.consultant_detail.room.ward.name,
      indoorcreatedAt: indoorData?.date,
      time: indoorData?.time,
    };
    // Replace any undefined or null values with "-"
    Object.keys(result).forEach((key) => {
      if (!result[key] && result[key] !== 0) {
        result[key] = "-";
      }
    });

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch data for Patient Discharge Print");
  }
};

exports.getDischargeSummaryPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");
    // Fetch the discharge summary data by refId
    const dischargeSummaryData = await DischargeSummaryModel.findOne({
      _id: refId,
    }).populate("medicine.frequency_id");
    if (!dischargeSummaryData)
      throw new Error("Discharge summary data not found");

    // Fetch the patient registration data by uhid
    const registrationData = await PatientRegisterationModel.findOne({
      uhid: dischargeSummaryData.uhid,
    })
      .populate("opd_type")
      .populate("department")
      .populate("consultant")
      .populate("sponsor");
    if (!registrationData)
      throw new Error("Patient registration data not found");
    // Fetch the indoor registration data by ipd_no
    const [indoorData] = await IndoorRegisterationModel.aggregate([
      { $match: { ipd_no: dischargeSummaryData.ipd_no, status: "active" } },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant_detail.doctor",
          foreignField: "_id",
          as: "consultant_detail.doctor",
        },
      },
      { $unwind: "$consultant_detail.doctor" },
      {
        $lookup: {
          from: "departments",
          localField: "consultant_detail.department",
          foreignField: "_id",
          as: "consultant_detail.department",
        },
      },
      { $unwind: "$consultant_detail.department" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "consultant_detail.referred_by",
          foreignField: "_id",
          as: "consultant_detail.referred_by",
        },
      },
      { $unwind: "$consultant_detail.referred_by" },
      {
        $lookup: {
          from: "roommasters",
          localField: "consultant_detail.room",
          foreignField: "_id",
          as: "consultant_detail.room",
        },
      },
      { $unwind: "$consultant_detail.room" },
      {
        $lookup: {
          from: "wardmasters",
          localField: "consultant_detail.room.ward",
          foreignField: "_id",
          as: "consultant_detail.room.ward",
        },
      },
      { $unwind: "$consultant_detail.room.ward" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "relationmasters",
          localField: "patient.guardian_type",
          foreignField: "_id",
          as: "patient.guardian_type",
        },
      },
      {
        $lookup: {
          from: "patientdischarges",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "patientDischarge",
        },
      },
      {
        $unwind: {
          path: "$patientDischarge",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          uhid: 1,
          ipd_no: 1,
          patientDischarge: { date: 1, time: 1 },
          date: 1,
          time: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            sponsor: { name: 1 },
            address: { address: 1, mobile: 1 },
            dob: 1,
            gender: 1,
            guardian_name: 1,
            guardian_type: 1,
          },
          adm_type: 1,
          consultant_detail: {
            bed_no: 1,
            doctor: { name: 1 },
            referred_by: { referral_name: 1 },
            department: { department: 1 },
            room: {
              room_no: 1,
              ward: {
                name: 1,
              },
            },
          },
        },
      },
    ]);
    if (!indoorData) throw new Error("Indoor registration data not found");
    const result = {
      // Discharge summary data
      uhid: dischargeSummaryData.uhid,
      createdBy: dischargeSummaryData.createdBy,
      ipd_no: dischargeSummaryData.ipd_no,
      date: indoorData.date || "-", // Add reg_date here
      time: indoorData.time || "-", // Add reg_time here
      other_details: {
        final_diagnosis: dischargeSummaryData.other_details.final_diagnosis,
        chief_complaints: dischargeSummaryData.other_details.chief_complaints,
        past_history: dischargeSummaryData.other_details.past_history,
        history: dischargeSummaryData.other_details.history,
        personal_history: dischargeSummaryData.other_details.personal_history,
        other_investigation:
          dischargeSummaryData.other_details.other_investigation,
        surgery_detail: dischargeSummaryData.other_details.surgery_detail,
        course_in_hospital:
          dischargeSummaryData.other_details.course_in_hospital,
        condition_at_discharge:
          dischargeSummaryData.other_details.condition_at_discharge,
        medicine: dischargeSummaryData.other_details.medicine,
      },
      adm_date: dischargeSummaryData.adm_date,
      dis_date: dischargeSummaryData.dis_date,
      medicine: dischargeSummaryData.medicine,
      diagnos: dischargeSummaryData.diagnos,
      next_follow_up: dischargeSummaryData.next_follow_up,
      clinical_examination: {
        consiouness_level:
          dischargeSummaryData.clinical_examination.consiouness_level,
        pulse: dischargeSummaryData.clinical_examination.pulse,
        blood_pressure_systolic:
          dischargeSummaryData.clinical_examination.blood_pressure_systolic,
        blood_pressure_diastolic:
          dischargeSummaryData.clinical_examination.blood_pressure_diastolic,
        temprature: dischargeSummaryData.clinical_examination.temprature,
        respiratory_rate:
          dischargeSummaryData.clinical_examination.respiratory_rate,
        chest: dischargeSummaryData.clinical_examination.chest,
        cvs: dischargeSummaryData.clinical_examination.cvs,
        abdomen: dischargeSummaryData.clinical_examination.abdomen,
        cns: dischargeSummaryData.clinical_examination.cns,
        any_other: dischargeSummaryData.clinical_examination.any_other,
        local_examination:
          dischargeSummaryData.clinical_examination.local_examination,
      },
      lab: {
        lab_investigation: dischargeSummaryData.lab.lab_investigation,
      },
      radiology: {
        radiology: dischargeSummaryData.radiology.radiology,
      },
      advice_on_discharge: {
        doctor_advice: dischargeSummaryData.advice_on_discharge.doctor_advice,
        emergency_contact_details:
          dischargeSummaryData.advice_on_discharge.emergency_contact_details,
      },
      general_examination: dischargeSummaryData?.general_examination,
      // Registration data
      gender: registrationData.gender,
      name: `${registrationData.name_suffix} ${registrationData.first_name} ${registrationData.last_name}`,
      address: registrationData.address?.address || "-",
      age: `${ageCalculator(registrationData.dob)}`,
      department: registrationData.department?.department || "-",
      consultant: registrationData.consultant?.name || "-",
      sponsor: registrationData.sponsor?.name || "-",
      mobile: registrationData.address?.mobile || "-",

      // Indoor registration data
      bed_no: indoorData.consultant_detail.bed_no,
      room_no: indoorData.consultant_detail.room.room_no,
      ward_name: indoorData.consultant_detail.room.ward.name,
      indoorcreatedAt: indoorData.createdAt,
      patientDischarge: indoorData.patientDischarge,
    };

    // Replace any undefined or null values with "-"
    Object.keys(result).forEach((key) => {
      if (!result[key] && result[key] !== 0) {
        result[key] = "-";
      }
    });

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch data for Discharge Summary Print");
  }
};


// Helper functions
function countAbnormalParameters(tests) {
  let count = 0;
  tests.forEach(test => {
    test.results.forEach(group => {
      group.parameters.forEach(param => {
        if (param.status !== 'normal' && param.status !== undefined) {
          count++;
        }
      });
    });
  });
  return count;
}

function calculateReportAge(createdAt) {
  const now = new Date();
  const created = new Date(createdAt);
  const diffHours = Math.floor((now - created) / (1000 * 60 * 60));
  return diffHours;
}

function hasCriticalValues(tests) {
  for (const test of tests) {
    for (const group of test.results) {
      for (const param of group.parameters) {
        if (param.status === 'critical_high' || param.status === 'critical_low') {
          return true;
        }
      }
    }
  }
  return false;
}

function formatDate(date) {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

exports.getLisResultEntryPrint = async (req, res) => {
  try {
    const { refId } = req.query;

    if (!refId) {
      return res.status(400).json({
        success: false,
        message: 'Reference ID is required'
      });
    }

    const result = await InvestigationResult.aggregate([
      // Match the investigation result
      {
        $match: { _id: new mongoose.Types.ObjectId(refId) }
      },
      // Lookup booking details
      {
        $lookup: {
          from: "investiagtionbookings",
          localField: "booking",
          foreignField: "_id",
          as: "bookingDetails"
        }
      },
      {
        $unwind: {
          path: "$bookingDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      // Lookup doctor details
      {
        $lookup: {
          from: "doctors",
          localField: "doctor",
          foreignField: "_id",
          as: "doctorDetails"
        }
      },
      {
        $unwind: {
          path: "$doctorDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      // Unwind service results
      {
        $unwind: "$service_results"
      },
      // Lookup test details
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_results.service",
          foreignField: "_id",
          as: "testDetails"
        }
      },
      {
        $unwind: {
          path: "$testDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      // Lookup category
      {
        $lookup: {
          from: "liscategorymasters",
          localField: "testDetails.category",
          foreignField: "_id",
          as: "categoryDetails"
        }
      },
      {
        $unwind: {
          path: "$categoryDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      // Lookup tube details
      {
        $lookup: {
          from: "listubetypes",
          localField: "testDetails.tubeid",
          foreignField: "_id",
          as: "tubeDetails"
        }
      },
      {
        $unwind: {
          path: "$tubeDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      // Unwind results
      {
        $unwind: {
          path: "$service_results.results",
          preserveNullAndEmptyArrays: true
        }
      },
      // Get parameter details from test parameters
      {
        $lookup: {
          from: "listestmasters",
          let: {
            testId: "$service_results.service",
            paramId: "$service_results.results.parameter"
          },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$_id", "$$testId"] }
              }
            },
            {
              $unwind: "$parameters"
            },
            {
              $match: {
                $expr: { $eq: ["$parameters._id", "$$paramId"] }
              }
            },
            {
              $project: {
                "parameterDetails": "$parameters"
              }
            }
          ],
          as: "paramInfo"
        }
      },
      {
        $unwind: {
          path: "$paramInfo",
          preserveNullAndEmptyArrays: true
        }
      },
      // Group by test and parameter groups
      {
        $group: {
          _id: {
            investigationId: "$_id",
            serviceId: "$service_results._id",
            testId: "$service_results.service",
            groupBy: "$paramInfo.parameterDetails.groupBy"
          },
          // Investigation details
          investigation: {
            $first: {
              _id: "$_id",
              barcode_no: "$barcode_no",
              uhid: "$uhid",
              ipd_no: "$ipd_no",
              patient_name: "$patient_name",
              age: "$age",
              gender: "$gender",
              doctor: "$doctorDetails",
              overall_status: "$overall_status",
              releasedAt: "$releasedAt",
              releasedBy: "$releasedBy",
              createdAt: "$createdAt",
              updatedAt: "$updatedAt"
            }
          },
          // Test details
          test: {
            $first: {
              _id: "$testDetails._id",
              test_name: "$testDetails.test_name",
              shortName: "$testDetails.shortName",
              category: "$categoryDetails.category_name",
              sampleType: "$testDetails.sampleType",
              method: "$testDetails.method",
              instrument: "$testDetails.instrument",
              tube: "$tubeDetails.description",
              interpretation: "$testDetails.interpretation",
              notes: "$testDetails.notes",
              turnaroundTime: "$testDetails.turnaroundTime"
            }
          },
          // Service result details
          serviceResult: {
            $first: {
              _id: "$service_results._id",
              status: "$service_results.status",
              testedAt: "$service_results.testedAt",
              verifiedAt: "$service_results.verifiedAt",
              technician: "$service_results.technician",
              verifiedBy: "$service_results.verifiedBy",
              instrument: "$service_results.instrument",
              method: "$service_results.method",
              remarks: "$service_results.remarks"
            }
          },
          // Booking details
          booking: {
            $first: {
              bill_no: "$bookingDetails.bill_no",
              date: "$bookingDetails.date",
              ref_by: "$bookingDetails.ref_by",
              sponsor: "$bookingDetails.sponsor",
              address: "$bookingDetails.address",
              mobile: "$bookingDetails.mobile"
            }
          },
          // Results grouped by parameter group
          parameters: {
            $push: {
              _id: "$service_results.results._id",
              parameter: "$service_results.results.parameter",
              parameter_name: "$paramInfo.parameterDetails.label",
              parameter_label: "$service_results.results.parameter_label",
              value: "$service_results.results.value",
              numericValue: "$service_results.results.numericValue",
              textValue: "$service_results.results.textValue",
              unit: "$paramInfo.parameterDetails.unit",
              referenceRange: "$paramInfo.parameterDetails.referenceRangeText",
              status: "$service_results.results.status",
              remarks: "$service_results.results.remarks",
              verified: "$service_results.results.verified",
              verifiedBy: "$service_results.results.verifiedBy",
              verifiedAt: "$service_results.results.verifiedAt",
              isCalculated: "$paramInfo.parameterDetails.isCalculated",
              helpDescriptions: "$paramInfo.parameterDetails.helpDescriptions",
              groupBy: "$paramInfo.parameterDetails.groupBy"
            }
          }
        }
      },
      // Group by test
      {
        $group: {
          _id: {
            investigationId: "$_id.investigationId",
            serviceId: "$_id.serviceId",
            testId: "$_id.testId"
          },
          investigation: { $first: "$investigation" },
          test: { $first: "$test" },
          serviceResult: { $first: "$serviceResult" },
          booking: { $first: "$booking" },
          parameterGroups: {
            $push: {
              groupName: "$_id.groupBy",
              parameters: "$parameters"
            }
          }
        }
      },
      // Group by investigation
      {
        $group: {
          _id: "$_id.investigationId",
          investigation: { $first: "$investigation" },
          booking: { $first: "$booking" },
          tests: {
            $push: {
              test: "$test",
              serviceResult: "$serviceResult",
              parameterGroups: "$parameterGroups"
            }
          }
        }
      },
      // Final projection
      {
        $project: {
          _id: 1,
          // Header Information
          header: {
            lab_name: "Your Lab Name",
            lab_address: "Your Lab Address",
            lab_contact: "Phone, Email",
            accreditation: "NABL/ISO Certified",
            report_id: "$investigation.barcode_no",
            bill_no: "$booking.bill_no",
            report_date: "$investigation.releasedAt",
            printed_date: new Date()
          },
          // Patient Information
          patient: {
            name: "$investigation.patient_name",
            uhid: "$investigation.uhid",
            ipd_no: "$investigation.ipd_no",
            age: "$investigation.age",
            gender: "$investigation.gender",
            mobile: "$booking.mobile",
            address: "$booking.address",
            referred_by: "$booking.ref_by"
          },
          // Doctor Information
          doctor: {
            name: "$investigation.doctor.name",
            qualification: "$investigation.doctor.qualification",
            registration_no: "$investigation.doctor.registration_no",
            specialty: "$investigation.doctor.specialty",
            contact: "$investigation.doctor.contact"
          },
          // Collection Information
          collection: {
            sample_collected: "$investigation.createdAt",
            received_date: "$investigation.createdAt",
            reported_date: "$investigation.releasedAt"
          },
          // Tests with grouped parameters
          tests: {
            $map: {
              input: "$tests",
              as: "test",
              in: {
                test_name: "$$test.test.test_name",
                category: "$$test.test.category",
                sample_type: "$$test.test.sampleType",
                method: "$$test.test.method",
                instrument: "$$test.serviceResult.instrument",
                status: "$$test.serviceResult.status",
                tested_at: "$$test.serviceResult.testedAt",
                verified_at: "$$test.serviceResult.verifiedAt",
                // Organize parameters by groups
                results: {
                  $map: {
                    input: "$$test.parameterGroups",
                    as: "group",
                    in: {
                      group_name: "$$group.groupName",
                      parameters: {
                        $map: {
                          input: "$$group.parameters",
                          as: "param",
                          in: {
                            parameter_name: "$$param.parameter_name",
                            value: "$$param.value",
                            numeric_value: "$$param.numericValue",
                            text_value: "$$param.textValue",
                            unit: "$$param.unit",
                            reference_range: "$$param.referenceRange",
                            status: "$$param.status",
                            remarks: "$$param.remarks",
                            is_calculated: "$$param.isCalculated",
                            help_description: "$$param.helpDescriptions",
                            // Format display value
                            display_value: {
                              $cond: {
                                if: { $ne: ["$$param.numericValue", null] },
                                then: {
                                  $concat: [
                                    { $toString: "$$param.numericValue" },
                                    " ",
                                    { $ifNull: ["$$param.unit", ""] }
                                  ]
                                },
                                else: "$$param.value"
                              }
                            },
                            // Status indicator
                            status_indicator: {
                              $switch: {
                                branches: [
                                  { case: { $eq: ["$$param.status", "high"] }, then: "↑" },
                                  { case: { $eq: ["$$param.status", "low"] }, then: "↓" },
                                  { case: { $eq: ["$$param.status", "critical_high"] }, then: "↑↑" },
                                  { case: { $eq: ["$$param.status", "critical_low"] }, then: "↓↓" }
                                ],
                                default: "•"
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                },
                // Test interpretation and notes
                interpretation: "$$test.test.interpretation",
                notes: "$$test.test.notes",
                technical_notes: "$$test.serviceResult.remarks"
              }
            }
          },
          // Footer Information
          footer: {
            overall_status: "$investigation.overall_status",
            released_by: "$investigation.releasedBy",
            released_at: "$investigation.releasedAt",
            verified_by: { $arrayElemAt: ["$tests.serviceResult.verifiedBy", 0] },
            disclaimer: "This is a computer generated report. For any queries, please contact the laboratory.",
            reference_ranges_note: "Reference ranges are method and population specific.",
            critical_values_note: "Critical values have been communicated to the physician."
          }
        }
      }
    ]);

    if (!result || result.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Result entry not found'
      });
    }

    const reportData = result[0];




    // Enhance with additional formatting
    const enhancedReport = {
      ...reportData,
      // Add calculated fields
      metadata: {
        total_tests: reportData.tests.length,
        abnormal_parameters: countAbnormalParameters(reportData.tests),
        report_age: calculateReportAge(reportData.investigation?.createdAt),
        is_critical: hasCriticalValues(reportData.tests)
      },
      // Format dates
      formatted_dates: {
        collection_date: formatDate(reportData.collection.sample_collected),
        report_date: formatDate(reportData.header.report_date),
        printed_date: formatDate(reportData.header.printed_date)
      }
    };

    res.status(200).json({
      success: true,
      data: enhancedReport,
      message: 'Lab report retrieved successfully'
    });

  } catch (error) {
    console.error('Error in getLisResultEntryPrint:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate lab report',
      error: error.message
    });
  }
};



exports.getRecieptVoucherPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");

    const [data] = await ReceiptVoucher.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "doctors",
          localField: "indoorRegisteration.consultant_detail.doctor",
          foreignField: "_id",
          as: "consultantDetail.doctor",
        },
      },
      { $unwind: "$consultantDetail.doctor" },
    ]);

    const result = {
      uhid: data?.patient?.uhid || "-",
      ipd_no: data?.ipd_no || "-",
      dateTime: data?.createdAt || "-",
      address: data?.patient?.address?.address || "-",
      patientName:
        `${data?.patient?.name_suffix} ${data?.patient?.first_name} ${data?.patient?.last_name}` ||
        "-",
      mobile: data?.patient?.address?.mobile || "-",
      age: `${ageCalculator(data?.patient?.dob) || 0}Y`,
      gender: data?.patient?.gender || "-",
      department: data?.patient?.department?.department || "-",
      doctor: data?.patient?.consultant?.name || "-",
      sponsor: data?.patient?.sponsor?.name || "-",

      // New fields from ReceiptVoucher
      receipt_no: data?.receipt_no || "-",
      cash_bank: data?.cash_bank || "-",
      payment_mode: data?.payment_mode || "-",
      payment_type: data?.payment_type || "-",
      received_amount: data?.received_amount || "0",
      remarks: data?.remarks || "-",
      date: data?.date || "-",
      time: data?.time || "-",

      consultantDetail: data?.indoorRegisteration?.consultant_detail || [],
      consultant: {
        ...data?.consultantDetail,
        doctor: data?.consultantDetail?.doctor?.name || "-",
      },
    };

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.log(error);
    res.status(400).send("Failed to get Receipt Voucher details");
  }
};

exports.getRefundVoucherPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");

    const [data] = await PaymentRefundVoucher.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "doctors",
          localField: "indoorRegisteration.consultant_detail.doctor",
          foreignField: "_id",
          as: "consultantDetail.doctor",
        },
      },
      { $unwind: "$consultantDetail.doctor" },
    ]);

    const result = {
      uhid: data?.patient?.uhid || "-",
      ipd_no: data?.ipd_no || "-",
      dateTime: data?.createdAt || "-",
      address: data?.patient?.address?.address || "-",
      patientName:
        `${data?.patient?.name_suffix} ${data?.patient?.first_name} ${data?.patient?.last_name}` ||
        "-",
      mobile: data?.patient?.address?.mobile || "-",
      age: `${ageCalculator(data?.patient?.dob) || 0}Y`,
      gender: data?.patient?.gender || "-",
      department: data?.patient?.department?.department || "-",
      doctor: data?.patient?.consultant?.name || "-",
      sponsor: data?.patient?.sponsor?.name || "-",

      // New fields from ReceiptVoucher
      doc_no: data?.doc_no || "-",
      cash_bank: data?.cash_bank || "-",
      payment_mode: data?.payment_mode || "-",
      payment_type: data?.payment_type || "-",
      amount: data?.amount || "0",
      remarks: data?.remarks || "-",
      date: data?.date || "-",
      time: data?.time || "-",

      consultantDetail: data?.indoorRegisteration?.consultant_detail || [],
      consultant: {
        ...data?.consultantDetail,
        doctor: data?.consultantDetail?.doctor?.name || "-",
      },
    };

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.log(error);
    res.status(400).send("Failed to get Payment Refund Voucher details");
  }
};

exports.getOpdRequisitionPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");

    const [data] = await OpdRequisition.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_servicemasters",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_listestmasters",
        },
      },
      {
        $addFields: {
          service_items: {
            $map: {
              input: "$service_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    service_name: {
                      $cond: {
                        if: {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$service_from_servicemasters",
                                  as: "service",
                                  cond: {
                                    $eq: ["$$service._id", "$$item.service"],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        then: {
                          $arrayElemAt: [
                            "$service_from_servicemasters.service_name",
                            {
                              $indexOfArray: [
                                "$service_from_servicemasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                        else: {
                          $arrayElemAt: [
                            "$service_from_listestmasters.test_name",
                            {
                              $indexOfArray: [
                                "$service_from_listestmasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                      },
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $unset: ["service_from_servicemasters", "service_from_listestmasters"],
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "medicine.medicine_name",
          foreignField: "_id",
          as: "medicine_info",
        },
      },
      {
        $addFields: {
          medicine: {
            $map: {
              input: "$medicine",
              as: "med",
              in: {
                $mergeObjects: [
                  "$$med",
                  {
                    medicine_name: {
                      $arrayElemAt: [
                        "$medicine_info.main.name",
                        {
                          $indexOfArray: [
                            "$medicine_info._id",
                            "$$med.medicine_name",
                          ],
                        },
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      { $unset: ["medicine_info"] },
    ]);
    const result = {
      uhid: data?.uhid || "-",
      dateTime: data?.createdAt || "-",
      address: data?.patient?.address?.address || "-",
      patientName:
        `${data?.patient?.name_suffix || ""} ${data?.patient?.first_name || ""
          } ${data?.patient?.last_name || ""}`.trim() || "-",
      mobile: data?.patient?.address?.mobile || "-",
      age: `${ageCalculator(data?.patient?.dob) || 0}Y`,
      gender: data?.patient?.gender || "-",
      department: data?.patient?.department?.department || "-",
      doctor: data?.patient?.consultant?.name || "-",
      sponsor: data?.patient?.sponsor?.name || "-",
      vital: {
        bp_sys: data.vital.bp_sys || "-",
        diastol: data.vital.diastol || "-",
        abdomen: data.vital.abdomen || "-",
        pulse: data.vital.pulse || "-",
        dm: data.vital.dm || "-",
        asthma: data.vital.asthma || "-",
        ihd: data.vital.ihd || "-",
        con_level: data.vital.con_level || "-",
        temp: data.vital.temp || "-",
        weight: data.vital.weight || "-",
        resp_rate: data.vital.resp_rate || "-",
        chest: data.vital.chest || "-",
        cvs: data.vital.cvs || "-",
        dre: data.vital.dre || "-",
        cns: data.vital.cns || "-",
        any_other: data.vital.any_other || "-",
        allergies: data.vital.allergies || "-",
        height: data.vital.height || "-",
        blood_group: data.vital.blood_group || "-",
        pallor: data.vital.pallor || "-",
        icterus: data.vital.icterus || "-",
        clubbing: data.vital.clubbing || "-",
        cyanos: data.vital.cyanos || "-",
        jvp: data.vital.jvp || "-",
        lymphade: data.vital.lymphade || "-",
        hydration: data.vital.hydration || "-",
      },
      complaints:
        data?.complaints?.map((c) => ({
          complaint: c.complaints || "-",
          duration: c.duration || "-",
        })) || [],
      diagnoses: data?.diagnos?.map((s) => ({
        add_diagnos: s.add_diagnos,
      })),
      service_items:
        data?.service_items?.map((s) => ({
          type: s.type || "-",
          doctor: s.doctor || "-",
          service: s.service || "-",
          service_name: s.service_name || "-",
          quantity: s.quantity || "-",
          rate: s.rate || "-",
          amount: s.amount || "-",
          net_amt: s.net_amt || "-",
        })) || [],
      medicines:
        data?.medicine?.map((m) => ({
          name: m.medicine_name || "-",
          dose: m.dose || "-",
          frequency: m.frequency || "-",
          morning: m.morning === "true",
          noon: m.noon === "true",
          evening: m.evening === "true",
          night: m.night === "true",
          days: m.days || "-",
          unit: m.unit || "-",
        })) || [],
      follow_up_date: data?.follow_up_date || "-",
      follow_up_days: data?.follow_up_days || "-",
      advice: data?.advice || "-",
      remarks: data?.remarks || "-",
    };
    console.log("HELLO RESULT", result);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get OPD Requisition Print details");
  }
};

exports.getOpdRequisitionProgressReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");
    const patientData = await OpdRequisition.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "opdrequisitions",
          localField: "uhid",
          foreignField: "uhid",
          as: "allRecords",
        },
      },
    ]);

    if (!patientData.length) {
      return res.status(404).json({ success: false, message: "No data found" });
    }

    const mergedData = patientData[0].allRecords.reduce(
      (acc, record) => {
        acc.complaints = [
          ...acc.complaints,
          ...(record.complaints || []).map((complaint) => ({
            ...complaint,
            createdAt: record.createdAt,
          })),
        ];

        acc.diagnos = [
          ...acc.diagnos,
          ...(record.diagnos || []).map((diagnosis) => ({
            ...diagnosis,
            createdAt: record.createdAt,
          })),
        ];
        acc.service_items = [
          ...acc.service_items,
          ...(record.service_items || []).map((service) => ({
            ...service,
            createdAt: record.createdAt,
          })),
        ];
        acc.medicine = [
          ...acc.medicine,
          ...(record.medicine || []).map((medicine) => ({
            ...medicine,
            createdAt: record.createdAt,
          })),
        ];
        acc.vitals.bp_sys.push(record.vital?.bp_sys || "-");
        acc.vitals.diastol.push(record.vital?.diastol || "-");
        acc.vitals.abdomen.push(record.vital?.abdomen || "-");
        acc.vitals.pulse.push(record.vital?.pulse || "-");
        acc.vitals.dm.push(record.vital?.dm || "-");
        acc.vitals.asthma.push(record.vital?.asthma || "-");
        acc.vitals.ihd.push(record.vital?.ihd || "-");
        acc.vitals.con_level.push(record.vital?.con_level || "-");
        acc.vitals.temp.push(record.vital?.temp || "-");
        acc.vitals.weight.push(record.vital?.weight || "-");
        acc.vitals.resp_rate.push(record.vital?.resp_rate || "-");
        acc.vitals.chest.push(record.vital?.chest || "-");
        acc.vitals.cvs.push(record.vital?.cvs || "-");
        acc.vitals.dre.push(record.vital?.dre || "-");
        acc.vitals.cns.push(record.vital?.cns || "-");
        acc.vitals.any_other.push(record.vital?.any_other || "-");
        acc.vitals.allergies.push(record.vital?.allergies || "-");
        acc.vitals.height.push(record.vital?.height || "-");
        acc.vitals.blood_group.push(record.vital?.blood_group || "-");
        acc.vitals.pallor.push(record.vital?.pallor || "-");
        acc.vitals.icterus.push(record.vital?.icterus || "-");
        acc.vitals.clubbing.push(record.vital?.clubbing || "-");
        acc.vitals.cyanos.push(record.vital?.cyanos || "-");
        acc.vitals.jvp.push(record.vital?.jvp || "-");
        acc.vitals.lymphade.push(record.vital?.lymphade || "-");
        acc.vitals.hydration.push(record.vital?.hydration || "-");
        acc.follow_up_date = record.follow_up_date || acc.follow_up_date;
        acc.follow_up_days = record.follow_up_days || acc.follow_up_days;
        acc.advice = record.advice || acc.advice;
        acc.remarks = record.remarks || acc.remarks;
        return acc;
      },
      {
        uhid: patientData[0].uhid || "-",
        dateTime: patientData[0].createdAt || "-",
        address: patientData[0]?.patient?.address?.address || "-",
        patientName:
          `${patientData[0]?.patient?.name_suffix || ""} ${patientData[0]?.patient?.first_name || ""
            } ${patientData[0]?.patient?.last_name || ""}`.trim() || "-",
        mobile: patientData[0]?.patient?.address?.mobile || "-",
        age: `${ageCalculator(patientData[0]?.patient?.dob) || 0}Y`,
        gender: patientData[0]?.patient?.gender || "-",
        department: patientData[0]?.patient?.department?.department || "-",
        doctor: patientData[0]?.patient?.consultant?.name || "-",
        sponsor: patientData[0]?.patient?.sponsor?.name || "-",
        vitals: {
          bp_sys: [],
          diastol: [],
          abdomen: [],
          pulse: [],
          dm: [],
          asthma: [],
          ihd: [],
          con_level: [],
          temp: [],
          weight: [],
          resp_rate: [],
          chest: [],
          cvs: [],
          dre: [],
          cns: [],
          any_other: [],
          allergies: [],
          height: [],
          blood_group: [],
          pallor: [],
          icterus: [],
          clubbing: [],
          cyanos: [],
          jvp: [],
          lymphade: [],
          hydration: [],
        },
        complaints: [],
        diagnos: [],
        service_items: [],
        medicine: [],
        follow_up_date: "-",
        follow_up_days: "-",
        advice: "-",
        remarks: "-",
      }
    );
    console.log("HELLO RESULT", mergedData);
    res.status(200).json({ success: true, data: mergedData });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get OPD Requisition Print details");
  }
};

exports.getRetailSalePosPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");

    const [data] = await RetailSalePos.aggregate([
      {
        $match: {
          _id: new ObjectId(refId),
          status: "active",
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
      { $unwind: { path: "$patient", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      {
        $unwind: {
          path: "$patient.department",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      {
        $unwind: {
          path: "$patient.consultant",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      {
        $unwind: { path: "$patient.sponsor", preserveNullAndEmptyArrays: true },
      },
      {
        $addFields: {
          productDetails: {
            $cond: {
              if: { $isArray: "$productDetails" },
              then: "$productDetails",
              else: [],
            },
          },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      {
        $addFields: {
          productDetails: {
            $map: {
              input: "$productDetails",
              as: "product",
              in: {
                product: "$$product.product",
                product_name: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$productInfo",
                        as: "info",
                        cond: { $eq: ["$$info._id", "$$product.product"] },
                      },
                    },
                    0,
                  ],
                },
                bill_qty: "$$product.bill_qty",
                rate: "$$product.rate",
                batch_no: "$$product.batch_no",
                gst: "$$product.gst",
                exp_date: "$$product.exp_date",
                amount: "$$product.amount",
                mrp: "$$product.mrp",
                mfg_date: "$$product.mfg_date",
                packing: "$$product.packing",
                disc_amt: "$$product.disc_amt",
                hsn_code: {
                  $ifNull: ["$$product.main.hsn_code", "-"],
                },
              },
            },
          },
        },
      },
    ]);

    const result = {
      receiptNo: data?.bill_no || "-",
      uhid: data?.uhid || "-",
      ipd_no: data?.ipd_no || "-",
      dateTime: data?.createdAt || "-",
      address: data?.patient?.address?.address || "-",
      patientName:
        data?.patient?.first_name || data?.patient?.last_name
          ? `${data?.patient?.name_suffix || ""} ${data?.patient?.first_name || ""
            } ${data?.patient?.last_name || ""}`.trim()
          : data?.patient_name || "-",
      mobile: data?.patient?.address?.mobile || "-",
      age: data?.patient?.dob ? `${ageCalculator(data?.patient?.dob)}Y` : "-",
      gender: data?.patient?.gender || "-",
      department: data?.patient?.department?.department || "-",
      doctor: data?.patient?.consultant?.name || data?.doctor_name || "-",
      sponsor: data?.patient?.sponsor?.name || "-",

      // Additional RetailSalePos fields
      inv_no: data?.inv_no || "-",
      remarks: data?.remarks || "-",
      sale_mode: data?.sale_mode || "-",
      ledger: data?.ledger || "-",
      tax_type: data?.tax_type || "-",
      pay_mode: data?.pay_mode || "-",

      // Product Details
      productDetails:
        data?.productDetails?.map((product) => ({
          product: product?.product || "-",
          product_name: product?.product_name?.main?.name || "-",
          bill_qty: product?.bill_qty || 0,
          rate: product?.rate || 0,
          batch_no: product?.batch_no || "-",
          gst: product?.gst || 0,
          exp_date: product?.exp_date || "-",
          amount: product?.amount || 0,
          mrp: product?.mrp || 0,
          mfg_date: product?.mfg_date || "-",
          disc_amt: product?.disc_amt || 0,
          packing: product?.product_name?.main?.packing || "-",
          hsn_code: product?.product_name?.main?.hsn_code || "-",
        })) || [],

      // Tax Details
      taxDetails:
        data?.taxDetails?.map((tax) => ({
          gst: tax.gst || 0,
          taxable_amount: tax.taxable_amount || 0,
          cgst: tax.cgst || 0,
          sgst: tax.sgst || 0,
        })) || [],

      total_amt: data?.total_amt || "0",
      net_amt: data?.net_amt || "0",
      service_disc: data?.service_disc || "0",
      total_recpt: data?.total_recpt || "0",
      pay_mode: data?.pay_mode || "0",
      disc_amt: data?.disc_amt || "0",
      balance_amt: data?.total_amt - data?.total_recpt || "0",
      rec_amt_1: data?.recpt_1 || 0,
      rec_amt_2: data?.recpt_2 || 0,
      cgst: data?.cgst || 0,
      sgst: data?.sgst || 0,
      dis_amount: data?.dis_amount,
      bill_amount: data?.bill_amount,
    };

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to get Retail Sales Pos Print details");
  }
};

exports.getSchemeAllotmentPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");
    const data = await SchemeAllotment.findOne({ _id: refId });
    const result = {
      card_no: data.card_no,
      date: data?.date,
      gender: data.gender,
      name: data.patient_name,
      state: data.state,
      city: data.city,
      age: data.age,
      email: data.email,
      address: data.address,
      charge: data.charge,
      mobile: data.mobile_no,
      aadhar: data.aadhar_no,
      image: data.image,
      scheme_valid_to: data.scheme_valid_to,
    };
    Object.keys(result).forEach((key) => {
      if (!result[key] && result[key] !== 0) {
        result[key] = "-";
      }
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch data for Scheme Allotment Print");
  }
};

exports.getDailyInvestigationPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    let filterObj;
    try {
      filterObj = JSON.parse(refId);
    } catch (e) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid refId format" });
    }

    const condition = {};
    if (filterObj.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      condition.createdAt = { $gte: fromDate };
    }
    if (filterObj.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      condition.createdAt = condition.createdAt || {};
      condition.createdAt.$lte = toDate;
    }

    if (filterObj.booking_mode) {
      condition.booking_mode = filterObj.booking_mode; // Filter based on booking_mode
    }

    // Fetch multiple investigation entries and populate doctor, ref_by, and sponsor
    const data = await InvestigationModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "doctors", // Collection name for doctors
          localField: "doctor",
          foreignField: "_id",
          as: "doctor_details",
        },
      },
      {
        $lookup: {
          from: "referralmasters", // Collection name for referralmasters
          localField: "ref_by",
          foreignField: "_id",
          as: "ref_by_details",
        },
      },
      {
        $lookup: {
          from: "sponsors", // Collection name for sponsors
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsor_details",
        },
      },
      {
        $lookup: {
          from: "listestmasters", // Collection name for test
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_items",
        },
      },
    ]);

    // If no data is found, return an appropriate response
    // if (!data || data.length === 0) {
    //   return res
    //     .status(404)
    //     .json({ success: false, message: "No investigation data found" });
    // }

    // Format each investigation result
    const results = data.map((entry) => {
      const patient = entry.patient || {};
      const doctor = entry.doctor_details[0] || {};
      const ref_by = entry.ref_by_details[0] || {};
      const sponsor = entry.sponsor_details[0] || {};
      const service_items = entry.service_items || [];

      const uhid = entry.uhid || [];
      const ipd_no = entry.ipd_no || [];
      const patientName = ` ${entry.patient_name}`;
      return {
        receiptNo: entry.bill_no || "-",
        billing_date: entry.createdAt
          ? entry.createdAt.toISOString().split("T")[0]
          : "-", // Format date
        uhid: uhid || "-",
        ipd_no: ipd_no || "-",
        patientName: patientName || "-",
        gender: patient.gender || "-",
        age: patient.age || "-",
        guardianName: patient.guardian_name || "-",
        address: patient.address || "-",
        refBy: ref_by.referral_name || "-",
        sponsor: sponsor.name || "-",
        doctor: doctor.name || "-",
        services: service_items.map((service) => ({
          serviceName: service.test_name || "-", // Assuming 'service' stores the name or ID
          quantity: service.quantity || 0,
          rate: service.rate || 0,
          amount: service.amount || 0,
          disc_amt: service.disc_amt || 0,
          gst_amt: service.gst_amt || 0,
        })),
        total_amt: entry.total_amt || "0",
        net_amt: entry.net_amt || "0",
        balance_amt: entry.balance_amt || "0",
        rec_amt_1: entry.rec_amt_1 || "0",
        rec_amt_2: entry.rec_amt_2 || "0",
        tds_amt: entry.tds_amt || "0",
        total_qty: entry.total_qty || "0",
        total_recpt: entry.total_recpt || "0",
        pay_mode: entry.pay_mode || "CASH",
        disc_amt: entry.disc_amt || "0",
        gst_amt: entry.gst_amt || "0",
        remarks: entry.remarks || "-",
        createdBy: entry.createdBy || "-",
        createdAt: entry.createdAt || "-",
      };
    });

    // Return the array of formatted results
    res.status(200).json({ success: true, data: results });
  } catch (err) {
    console.error(err);
    res.status(400).json({
      success: false,
      message: "Failed to get Daily Investigation Print details",
    });
  }
};

exports.getIpdActivePatientPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    let filterObj;
    try {
      filterObj = JSON.parse(refId);
    } catch (e) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid refId format" });
    }
    // Set condition for status and admission_status
    const condition = { status: "active", admission_status: "admit" };
    // Add date filters if available
    if (filterObj.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      condition.date = { $gte: fromDate };
    }
    if (filterObj.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      condition.date = condition.date || {};
      condition.date.$lte = toDate;
    }
    const data = await IndoorRegisterationModel.aggregate([
      { $match: condition },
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
          from: "doctors",
          localField: "consultant_detail.doctor",
          foreignField: "_id",
          as: "consultant_detail.doctor",
        },
      },
      { $unwind: "$consultant_detail.doctor" },
      {
        $lookup: {
          from: "departments",
          localField: "consultant_detail.department",
          foreignField: "_id",
          as: "consultant_detail.department",
        },
      },
      { $unwind: "$consultant_detail.department" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "consultant_detail.referred_by",
          foreignField: "_id",
          as: "consultant_detail.referred_by",
        },
      },
      { $unwind: "$consultant_detail.referred_by" },
      {
        $lookup: {
          from: "roommasters",
          localField: "consultant_detail.room",
          foreignField: "_id",
          as: "consultant_detail.room",
        },
      },
      { $unwind: "$consultant_detail.room" },
      {
        $lookup: {
          from: "wardmasters",
          localField: "consultant_detail.room.ward",
          foreignField: "_id",
          as: "consultant_detail.room.ward",
        },
      },
      { $unwind: "$consultant_detail.room.ward" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "relationmasters",
          localField: "patient.guardian_type",
          foreignField: "_id",
          as: "patient.guardian_type",
        },
      },
      {
        $project: {
          uhid: 1,
          createdAt: 1,
          date: 1,
          time: 1,
          ipd_no: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            sponsor: { name: 1 },
            address: { address: 1, mobile: 1 },
            dob: 1,
            gender: 1,
            guardian_name: 1,
            guardian_type: 1,
          },
          adm_type: 1,
          consultant_detail: {
            bed_no: 1,
            doctor: { name: 1 },
            referred_by: { referral_name: 1 },
            department: { department: 1 },
            room: {
              room_no: 1,
              ward: {
                name: 1,
              },
            },
          },
        },
      },
    ]);
    const result = data ? data : {};
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to get Active Patient Report Print Details");
  }
};

exports.getAppointmentRegisterPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    let filterObj;

    // Try parsing the refId (assumed to be a JSON string)
    try {
      filterObj = JSON.parse(refId);
    } catch (e) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid refId format" });
    }

    // Define the initial condition to filter active appointments
    const condition = { status: "active" };

    // Apply filtering based on 'from_date' and 'to_date' if they exist in the request
    if (filterObj.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      condition.createdAt = { $gte: fromDate };
    }
    if (filterObj.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      condition.createdAt = condition.createdAt || {};
      condition.createdAt.$lte = toDate;
    }

    // Perform aggregation to retrieve the appointment details
    const AppointmentData = await AppointmentRegisterReport.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "doctors",
          localField: "doctor", // Update according to the new field name
          foreignField: "_id",
          as: "doctor",
        },
      },
      { $unwind: "$doctor" },
      {
        $lookup: {
          from: "states",
          localField: "state", // Updated field name
          foreignField: "_id",
          as: "state",
        },
      },
      { $unwind: "$state" },
      {
        $lookup: {
          from: "cities",
          localField: "city", // Updated field name
          foreignField: "_id",
          as: "city",
        },
      },
      { $unwind: "$city" },
      {
        $lookup: {
          from: "sponsors",
          localField: "category", // Updated field name
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: "$category" },
      {
        $project: {
          app_no: 1,
          patient_name: 1,
          gender: 1,
          age: 1,
          mobile: 1,
          country: 1,
          state: 1,
          city: 1,
          address: 1,
          location: 1,
          doctor: { name: 1 },
          department: 1,
          town: 1,
          category: { name: 1 },
          service: 1,
          remarks: 1,
          total: 1,
          recd: 1,
          bal: 1,
          receipt_mode: 1,
          cheque_no: 1,
          authorize: 1,
          createdAt: 1,
          createdBy: 1,
        },
      },
    ]);

    // Organize the result into the desired format
    const opdData = {
      data: AppointmentData,
    };

    // Respond with the formatted data
    res.status(200).json({ success: true, data: { opdData } });
  } catch (err) {
    console.error(err);
    res
      .status(400)
      .send("Failed to get Appointment Register Report Print Details");
  }
};

exports.getBalanceRegisterReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };

    if (filterObj?.from_date) {
      const date = new Date(filterObj.from_date);
      date.setHours(0, 0, 0, 0);
      condition.date = { $gte: date };
    }
    if (filterObj?.to_date) {
      const date = new Date(filterObj.to_date);
      date.setHours(23, 59, 59, 59);
      if (condition.date) {
        condition.date["$lte"] = date;
      } else {
        condition.date = { $lte: date };
      }
    }

    const indoorServiceList = await IndoorServiceModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
        },
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "serviceDetails",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "testDetails",
        },
      },
      {
        $addFields: {
          combinedServiceDetails: {
            $concatArrays: [
              {
                $map: {
                  input: "$serviceDetails",
                  as: "service",
                  in: {
                    _id: "$$service._id",
                    service_name: "$$service.service_name",
                  },
                },
              },
              {
                $map: {
                  input: "$testDetails",
                  as: "test",
                  in: {
                    _id: "$$test._id",
                    test_name: "$$test.test_name",
                  },
                },
              },
            ],
          },
        },
      },
      {
        $lookup: {
          from: "receiptvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "receipts",
        },
      },
      {
        $addFields: {
          total_received_from_vouchers: {
            $sum: "$receipts.received_amount",
          },
        },
      },
      {
        $lookup: {
          from: "paymentrefundvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "refunds",
        },
      },
      {
        $addFields: {
          total_refund: {
            $sum: "$refunds.amount",
          },
        },
      },
      {
        $lookup: {
          from: "roommasters",
          localField: "indoorRegisteration.consultant_detail.room",
          foreignField: "_id",
          as: "roomDetails",
        },
      },
      {
        $unwind: "$roomDetails",
      },
      {
        $addFields: {
          total_room_charge: {
            $round: [
              {
                $multiply: [
                  "$roomDetails.charge",
                  {
                    $cond: [
                      {
                        $ifNull: ["$indoorRegisteration.discharge_date", null],
                      },
                      {
                        $divide: [
                          {
                            $subtract: [
                              new Date(),
                              "$indoorRegisteration.date",
                            ],
                          },
                          1000 * 60 * 60 * 24,
                        ],
                      },
                      {
                        $divide: [
                          {
                            $subtract: [
                              new Date(),
                              "$indoorRegisteration.date",
                            ],
                          },
                          1000 * 60 * 60 * 24,
                        ],
                      },
                    ],
                  },
                ],
              },
              2,
            ],
          },
        },
      },
      {
        $project: {
          date: 1,
          billing_date: 1,
          ipd_no: 1,
          createdAt: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          total_recd: {
            $add: ["$total_recd", "$total_received_from_vouchers"],
          },
          total_refund: 1,
          disc_amt: 1,
          service_items: 1,
          total_amt: 1,
          room: 1,
          total_room_charge: 1,
          total_balance: {
            $round: [
              {
                $subtract: [
                  { $add: ["$total_amt", "$total_room_charge"] },
                  {
                    $add: ["$total_recd", "$disc_amt", "$total_refund"],
                  },
                ],
              },
              2, // Rounding to 2 decimal places
            ],
          },
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            uhid: 1,
            consultant: { name: 1 },
            sponsor: { name: 1 },
          },
          combinedServiceDetails: 1,
        },
      },
    ]);

    const indoorServiceData = {
      data: indoorServiceList,
      stats: {
        bill_amt: 0,
        disc_amt: 0,
        recd_amt: 0,
        bal_amt: 0,
        total_room_charge: 0,
      },
    };

    indoorServiceList.forEach((data) => {
      indoorServiceData.stats.bal_amt += data.total_balance;
      indoorServiceData.stats.disc_amt += data.disc_amt;
      indoorServiceData.stats.bill_amt +=
        data.total_amt + data.total_room_charge;
      indoorServiceData.stats.recd_amt += data.total_recd;
    });

    res.status(200).json({
      success: true,
      data: { indoorServiceData },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Collection Summary Print Details");
  }
};

exports.getBillRegisterReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };

    // Apply date range filters based on from_date and to_date
    if (filterObj?.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      condition.date = { $gte: fromDate };
    }
    if (filterObj?.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 59);
      if (condition.date) {
        condition.date["$lte"] = toDate;
      } else {
        condition.date = { $lte: toDate };
      }
    }

    // Fetch FinalBill data from the database
    const finalBillList = await FinalBill.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $project: {
          date: 1,
          ipd_no: 1,
          uhid: 1,
          net_amt: 1,
          balance_amt: 1,
          status: 1,
          createdAt: 1,
          bill_no: 1,
          total_amt: 1,
          createdBy: 1,
          patient: {
            first_name: 1,
            last_name: 1,
            uhid: 1,
            consultant: { name: 1 },
            sponsor: { name: 1 },
          },
        },
      },
    ]);

    // Prepare data for the response
    const finalBillData = {
      data: finalBillList,
      stats: { bill_amt: 0, recd_amt: 0, bal_amt: 0 },
    };

    // Aggregate stats from the finalBillList
    finalBillList.forEach((data) => {
      finalBillData.stats.bal_amt += data.balance_amt;
      finalBillData.stats.bill_amt += data.net_amt;
      finalBillData.stats.recd_amt += data.net_amt - data.balance_amt;
    });

    res.status(200).json({
      success: true,
      data: finalBillData,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to get Bill Register Report Print Details");
  }
};

exports.getCollectionAnalysisPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };
    if (filterObj?.from_date) {
      const date = new Date(filterObj.from_date);
      date.setHours(0, 0, 0, 0);
      condition.date = { $gte: date };
    }
    if (filterObj?.to_date) {
      const date = new Date(filterObj.to_date);
      date.setHours(23, 59, 59, 59);
      if (condition.date) {
        condition.date["$lte"] = date;
      } else {
        condition.date = { $lte: date };
      }
    }
    const patientRegisterationData = await PatientRegisterationModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant",
          foreignField: "_id",
          as: "consultant",
        },
      },
      { $unwind: "$consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsor",
        },
      },
      { $unwind: "$sponsor" },
      {
        $project: {
          date: 1,
          createdAt: 1,
          op_no: 1,
          first_name: 1,
          last_name: 1,
          name_suffix: 1,
          uhid: 1,
          adm_no_date: 1,
          payment_mode: 1,
          chq_card_no: 1,
          consultant: { name: 1 },
          sponsor: { name: 1 },
          reg: 1,
          disc: 1,
          recd: 1,
          bal: 1,
        },
      },
    ]);
    const opdData = {
      data: patientRegisterationData,
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };
    patientRegisterationData.forEach(({ reg, disc, recd, bal }) => {
      opdData.stats.bill_amt += reg;
      opdData.stats.bal_amt += bal;
      opdData.stats.disc_amt += disc;
      opdData.stats.recd_amt += recd;
    });

    const opdBilling = await OpdBillingModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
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
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters", // Assuming services collection
          localField: "service_items.service", // Field in service_items array to match
          foreignField: "_id", // Foreign field in services collection
          as: "service_details", // Store matched service details in this field
        },
      },

      // Lookup for listestmasters (listestmasters collection)
      {
        $lookup: {
          from: "listestmasters", // Assuming listestmasters collection
          localField: "service_items.service", // Field in service_items to match
          foreignField: "_id", // Foreign field in listestmasters collection
          as: "listestmaster_details", // Store matched listestmasters details
        },
      },

      {
        $addFields: {
          combinedServiceDetails: {
            $map: {
              input: "$service_items", // Loop through service_items array
              as: "item",
              in: {
                $let: {
                  vars: {
                    serviceDetail: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$service_details",
                            as: "service",
                            cond: { $eq: ["$$service._id", "$$item.service"] },
                          },
                        },
                        0,
                      ],
                    },
                    listestmasterDetail: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$listestmaster_details",
                            as: "list",
                            cond: { $eq: ["$$list._id", "$$item.service"] },
                          },
                        },
                        0,
                      ],
                    },
                  },
                  in: {
                    $cond: {
                      if: { $ifNull: ["$$serviceDetail.service_name", false] },
                      then: {
                        // If service name found, return both service_name and _id
                        service_name: "$$serviceDetail.service_name",
                        _id: "$$serviceDetail._id",
                      },
                      else: {
                        // Otherwise return test_name and _id from listestmasters
                        service_name: "$$listestmasterDetail.test_name",
                        _id: "$$listestmasterDetail._id",
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      {
        $project: {
          date: 1,
          createdAt: 1,
          uhid: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          total_recd: 1,
          disc_amt: 1,
          total_amt: 1,
          service_items: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            adm_no_date: 1,
            last_name: 1,
            consultant: {
              name: 1,
            },
            sponsor: { name: 1 },
          },
          combinedServiceDetails: 1,
        },
      },
    ]);

    const opdBillingData = {
      data: opdBilling,
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };

    opdBilling.forEach((data) => {
      opdBillingData.stats.bal_amt += data.balance_amt;
      opdBillingData.stats.disc_amt += data.disc_amt;
      opdBillingData.stats.bill_amt += data.total_amt;
      opdBillingData.stats.recd_amt += data.total_recd;
    });

    const indoorServiceList = await IndoorServiceModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
        },
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "indoorRegisteration.consultant_detail.doctor",
          foreignField: "_id",
          as: "consultant",
        },
      },
      { $unwind: "$consultant" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "serviceDetails",
        },
      },
      // Lookup for test details from listestmasters
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "testDetails",
        },
      },
      // Combine both serviceDetails and testDetails arrays into one array
      {
        $addFields: {
          combinedServiceDetails: {
            $concatArrays: [
              {
                $map: {
                  input: "$serviceDetails",
                  as: "service",
                  in: {
                    _id: "$$service._id",
                    service_name: "$$service.service_name", // Modify to include only necessary fields
                  },
                },
              },
              {
                $map: {
                  input: "$testDetails",
                  as: "test",
                  in: {
                    _id: "$$test._id",
                    test_name: "$$test.test_name", // Modify to include only necessary fields
                  },
                },
              },
            ],
          },
        },
      },
      {
        $project: {
          date: 1,
          billing_date: 1,
          createdAt: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          ipd_no: 1,
          total_recd: 1,
          disc_amt: 1,
          service_items: 1,
          total_amt: 1,
          consultant: {
            name: 1,
          },
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            uhid: 1,
            consultant: { name: 1 },
            sponsor: { name: 1 },
          },
          combinedServiceDetails: 1,
        },
      },
    ]);

    const indoorServiceData = {
      data: indoorServiceList,
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };

    indoorServiceList.forEach((data) => {
      indoorServiceData.stats.bal_amt += data.balance_amt;
      indoorServiceData.stats.disc_amt += data.disc_amt;
      indoorServiceData.stats.bill_amt += data.total_amt;
      indoorServiceData.stats.recd_amt += data.total_recd;
    });

    res.status(200).json({
      success: true,
      data: { opdBillingData, indoorServiceData },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Collection Summary Print Details");
  }
};

exports.getCreditRegisterReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };

    if (filterObj?.user) {
      condition.createdBy = filterObj.user.trim();
    }
    if (filterObj?.from_date) {
      const date = new Date(filterObj.from_date);
      date.setHours(0, 0, 0, 0);
      condition.date = { $gte: date };
    }
    if (filterObj?.to_date) {
      const date = new Date(filterObj.to_date);
      date.setHours(23, 59, 59, 59);
      if (condition.date) {
        condition.date["$lte"] = date;
      } else {
        condition.date = { $lte: date };
      }
    }

    const indoorServiceList = await IndoorServiceModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
        },
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "doctors",
          localField: "indoorRegisteration.consultant_detail.doctor",
          foreignField: "_id",
          as: "consultant",
        },
      },
      { $unwind: "$consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "serviceDetails",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "testDetails",
        },
      },
      {
        $addFields: {
          combinedServiceDetails: {
            $concatArrays: [
              {
                $map: {
                  input: "$serviceDetails",
                  as: "service",
                  in: {
                    _id: "$$service._id",
                    service_name: "$$service.service_name",
                  },
                },
              },
              {
                $map: {
                  input: "$testDetails",
                  as: "test",
                  in: {
                    _id: "$$test._id",
                    test_name: "$$test.test_name",
                  },
                },
              },
            ],
          },
        },
      },
      {
        $lookup: {
          from: "receiptvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "receipts",
        },
      },
      {
        $addFields: {
          total_received_from_vouchers: {
            $sum: "$receipts.received_amount",
          },
        },
      },
      {
        $lookup: {
          from: "paymentrefundvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "refunds",
        },
      },
      {
        $addFields: {
          total_refund: {
            $sum: "$refunds.amount",
          },
        },
      },
      {
        $lookup: {
          from: "roommasters",
          localField: "indoorRegisteration.consultant_detail.room",
          foreignField: "_id",
          as: "roomDetails",
        },
      },
      {
        $unwind: "$roomDetails",
      },
      {
        $addFields: {
          total_room_charge: {
            $round: [
              {
                $multiply: [
                  "$roomDetails.charge",
                  {
                    $cond: [
                      {
                        $ifNull: ["$indoorRegisteration.discharge_date", null],
                      },
                      {
                        $divide: [
                          {
                            $subtract: [
                              new Date(),
                              "$indoorRegisteration.date",
                            ],
                          },
                          1000 * 60 * 60 * 24,
                        ],
                      },
                      {
                        $divide: [
                          {
                            $subtract: [
                              new Date(),
                              "$indoorRegisteration.date",
                            ],
                          },
                          1000 * 60 * 60 * 24,
                        ],
                      },
                    ],
                  },
                ],
              },
              2,
            ],
          },
        },
      },
      {
        $project: {
          date: 1,
          billing_date: 1,
          createdBy: 1,
          ipd_no: 1,
          createdAt: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          consultant: {
            name: 1,
          },
          total_recd: {
            $add: ["$total_recd", "$total_received_from_vouchers"],
          },
          total_refund: 1,
          disc_amt: 1,
          service_items: 1,
          total_amt: 1,
          room: 1,
          total_room_charge: 1,
          total_balance: {
            $round: [
              {
                $subtract: [
                  { $add: ["$total_amt", "$total_room_charge"] },
                  {
                    $add: ["$total_recd", "$disc_amt", "$total_refund"],
                  },
                ],
              },
              2, // Rounding to 2 decimal places
            ],
          },
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            uhid: 1,
            consultant: { name: 1 },
            sponsor: { name: 1 },
          },
          combinedServiceDetails: 1,
        },
      },
    ]);

    const indoorServiceData = {
      data: indoorServiceList,
      stats: {
        bill_amt: 0,
        disc_amt: 0,
        recd_amt: 0,
        bal_amt: 0,
        total_room_charge: 0,
      },
    };

    indoorServiceList.forEach((data) => {
      indoorServiceData.stats.bal_amt += data.balance_amt;
      indoorServiceData.stats.disc_amt += data.disc_amt;
      indoorServiceData.stats.bill_amt +=
        data.total_amt + data.total_room_charge;
      indoorServiceData.stats.recd_amt += data.total_recd;
    });

    res.status(200).json({
      success: true,
      data: { indoorServiceData },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Collection Summary Print Details");
  }
};

exports.getDiscountRegisterReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };

    if (filterObj?.user) {
      condition.createdBy = filterObj.user.trim();
    }

    if (filterObj?.from_date) {
      const date = new Date(filterObj.from_date);
      date.setHours(0, 0, 0, 0);
      condition.date = { $gte: date };
    }
    if (filterObj?.to_date) {
      const date = new Date(filterObj.to_date);
      date.setHours(23, 59, 59, 59);
      if (condition.date) {
        condition.date["$lte"] = date;
      } else {
        condition.date = { $lte: date };
      }
    }

    const indoorServiceList = await IndoorServiceModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
        },
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "doctors",
          localField: "indoorRegisteration.consultant_detail.doctor",
          foreignField: "_id",
          as: "consultant",
        },
      },
      { $unwind: "$consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "serviceDetails",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "testDetails",
        },
      },
      {
        $addFields: {
          combinedServiceDetails: {
            $concatArrays: [
              {
                $map: {
                  input: "$serviceDetails",
                  as: "service",
                  in: {
                    _id: "$$service._id",
                    service_name: "$$service.service_name",
                  },
                },
              },
              {
                $map: {
                  input: "$testDetails",
                  as: "test",
                  in: {
                    _id: "$$test._id",
                    test_name: "$$test.test_name",
                  },
                },
              },
            ],
          },
        },
      },
      {
        $lookup: {
          from: "receiptvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "receipts",
        },
      },
      {
        $addFields: {
          total_received_from_vouchers: {
            $sum: "$receipts.received_amount",
          },
        },
      },
      {
        $lookup: {
          from: "paymentrefundvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "refunds",
        },
      },
      {
        $addFields: {
          total_refund: {
            $sum: "$refunds.amount",
          },
        },
      },
      {
        $lookup: {
          from: "roommasters",
          localField: "indoorRegisteration.consultant_detail.room",
          foreignField: "_id",
          as: "roomDetails",
        },
      },
      {
        $unwind: "$roomDetails",
      },
      {
        $addFields: {
          total_room_charge: {
            $round: [
              {
                $multiply: [
                  "$roomDetails.charge",
                  {
                    $cond: [
                      {
                        $ifNull: ["$indoorRegisteration.discharge_date", null],
                      },
                      {
                        $divide: [
                          {
                            $subtract: [
                              new Date(),
                              "$indoorRegisteration.date",
                            ],
                          },
                          1000 * 60 * 60 * 24,
                        ],
                      },
                      {
                        $divide: [
                          {
                            $subtract: [
                              new Date(),
                              "$indoorRegisteration.date",
                            ],
                          },
                          1000 * 60 * 60 * 24,
                        ],
                      },
                    ],
                  },
                ],
              },
              2,
            ],
          },
        },
      },
      {
        $project: {
          date: 1,
          billing_date: 1,
          ipd_no: 1,
          createdAt: 1,
          createdBy: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          consultant: {
            name: 1,
          },
          total_recd: {
            $add: ["$total_recd", "$total_received_from_vouchers"],
          },
          total_refund: 1,
          disc_amt: 1,
          service_items: 1,
          total_amt: 1,
          room: 1,
          total_room_charge: 1,
          total_balance: {
            $round: [
              {
                $subtract: [
                  { $add: ["$total_amt", "$total_room_charge"] },
                  {
                    $add: ["$total_recd", "$disc_amt", "$total_refund"],
                  },
                ],
              },
              2, // Rounding to 2 decimal places
            ],
          },
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            uhid: 1,
            consultant: { name: 1 },
            sponsor: { name: 1 },
          },
          combinedServiceDetails: 1,
        },
      },
    ]);

    const indoorServiceData = {
      data: indoorServiceList,
      stats: {
        bill_amt: 0,
        disc_amt: 0,
        recd_amt: 0,
        bal_amt: 0,
        total_room_charge: 0,
      },
    };

    indoorServiceList.forEach((data) => {
      indoorServiceData.stats.bal_amt += data.balance_amt;
      indoorServiceData.stats.disc_amt += data.disc_amt;
      indoorServiceData.stats.bill_amt +=
        data.total_amt + data.total_room_charge;
      indoorServiceData.stats.recd_amt += data.total_recd;
    });

    res.status(200).json({
      success: true,
      data: { indoorServiceData },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Collection Summary Print Details");
  }
};

exports.getRefundRegisterReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };

    if (filterObj?.user) {
      condition.createdBy = filterObj.user.trim();
    }

    if (filterObj?.from_date) {
      const date = new Date(filterObj.from_date);
      date.setHours(0, 0, 0, 0);
      condition.date = { $gte: date };
    }

    if (filterObj?.to_date) {
      const date = new Date(filterObj.to_date);
      date.setHours(23, 59, 59, 59);
      if (condition.date) {
        condition.date["$lte"] = date;
      } else {
        condition.date = { $lte: date };
      }
    }

    const data = await PaymentRefundVoucher.aggregate([
      {
        $match: condition,
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "doctors",
          localField: "indoorRegisteration.consultant_detail.doctor",
          foreignField: "_id",
          as: "consultantDetail.doctor",
        },
      },
      { $unwind: "$consultantDetail.doctor" },
    ]);

    // Format the results as per your needs
    const results = data.map((item) => {
      return {
        uhid: item?.patient?.uhid || "-",
        ipd_no: item?.ipd_no || "-",
        dateTime: item?.createdAt || "-",
        createdBy: item?.createdBy || "-",
        address: item?.patient?.address?.address || "-",
        patientName:
          `${item?.patient?.name_suffix} ${item?.patient?.first_name} ${item?.patient?.last_name}` ||
          "-",
        mobile: item?.patient?.address?.mobile || "-",
        age: `${ageCalculator(item?.patient?.dob) || 0}Y`,
        gender: item?.patient?.gender || "-",
        department: item?.patient?.department?.department || "-",
        doctor: item?.patient?.consultant?.name || "-",
        sponsor: item?.patient?.sponsor?.name || "-",
        doc_no: item?.doc_no || "-",
        cash_bank: item?.cash_bank || "-",
        payment_mode: item?.payment_mode || "-",
        payment_type: item?.payment_type || "-",
        amount: item?.amount || "0",
        remarks: item?.remarks || "-",
        date: item?.date || "-",
        time: item?.time || "-",

        consultantDetail: item?.indoorRegisteration?.consultant_detail || [],
        consultant: {
          ...item?.consultantDetail,
          doctor: item?.consultantDetail?.doctor?.name || "-",
        },
      };
    });

    // Send the response back
    res.status(200).json({
      success: true,
      data: results,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Refund Register Print Details");
  }
};

exports.getServiceMasterReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = {
      status: { $in: ["active", "default"] },
    };
    if (filterObj?.group && filterObj.group !== "All") {
      condition.main_group = new mongoose.Types.ObjectId(filterObj.group);
    }
    const data = await ServiceMastersModel.aggregate([
      {
        $match: condition,
      },
      {
        $lookup: {
          from: "groups",
          localField: "main_group",
          foreignField: "_id",
          as: "main_group",
        },
      },
      {
        $unwind: {
          path: "$main_group",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "subgroups",
          localField: "sub_group",
          foreignField: "_id",
          as: "sub_group",
        },
      },
      {
        $unwind: {
          path: "$sub_group",
          preserveNullAndEmptyArrays: true,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Service Master Report Details");
  }
};

exports.getDoctorMasterReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = {
      status: { $in: ["active", "default"] },
    };
    if (filterObj?.department) {
      condition["qualification_details.department"] =
        new mongoose.Types.ObjectId(filterObj.department);
    }
    console.log("Condition for Doctor Model:", condition);
    const data = await DoctorModel.aggregate([
      {
        $match: condition,
      },
      {
        $lookup: {
          from: "feegroups",
          localField: "other_details.feegroup",
          foreignField: "_id",
          as: "other_details.feegroup",
        },
      },
      {
        $unwind: {
          path: "$other_details.feegroup",
          preserveNullAndEmptyArrays: true,
        },
      },
    ]);
    res.status(200).json({
      success: true,
      data: data,
    });
  } catch (err) {
    console.log("Error fetching Doctor Master Report:", err);
    res.status(400).send("Failed to get Doctor Master Report Details");
  }
};

exports.getSampleCollectionReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = {};

    if (filterObj?.from_date) {
      const date = new Date(filterObj.from_date);
      date.setHours(0, 0, 0, 0);
      condition.date = { $gte: date };
    }
    if (filterObj?.to_date) {
      const date = new Date(filterObj.to_date);
      date.setHours(23, 59, 59, 59);
      if (condition.date) {
        condition.date["$lte"] = date;
      } else {
        condition.date = { $lte: date };
      }
    }

    const data = await SampleCollection.aggregate([
      {
        $match: condition,
      },
      {
        $unwind: {
          path: "$service_items",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "serviceDetails",
        },
      },
      {
        $unwind: {
          path: "$serviceDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $group: {
          _id: "$_id",
          uhid: { $first: "$uhid" },
          ipd_no: { $first: "$ipd_no" },
          bill_no: { $first: "$bill_no" },
          dateTime: { $first: "$date" },
          patientName: { $first: "$patient_name" },
          mobile: { $first: "$mobile_no" },
          age: { $first: "$age" },
          gender: { $first: "$gender" },
          doctor: { $first: "$doctor" },
          serviceItems: {
            $push: {
              service: "$service_items.service",
              quantity: "$service_items.quantity",
              rate: "$service_items.rate",
              amount: "$service_items.amount",
              disc_amt: "$service_items.disc_amt",
              net_amt: "$service_items.net_amt",
              collected: {
                $cond: {
                  if: { $eq: ["$service_items.collected", true] },
                  then: "Yes",
                  else: "No",
                },
              },
              result: {
                $cond: {
                  if: { $eq: ["$service_items.result", true] },
                  then: "Passed",
                  else: "Failed",
                },
              },
              test_name: "$serviceDetails.test_name",
            },
          },
        },
      },
    ]);

    const results = data.map((item) => {
      return {
        bill_no: item.bill_no || "-",
        uhid: item.uhid || "-",
        ipd_no: item.ipd_no || "-",
        dateTime: item.dateTime || "-",
        patientName: item.patientName || "-",
        mobile: item.mobile || "-",
        age: `${item.age || 0}Y`,
        gender: item.gender || "-",
        doctor: item.doctor || "-",
        serviceItems: item.serviceItems || [],
      };
    });

    res.status(200).json({
      success: true,
      data: results,
    });
  } catch (err) {
    console.log(err);
    res
      .status(400)
      .send("Failed to get Sample Collection Report Print Details");
  }
};

exports.getDoctorWiseOpdProcedureReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };

    // Extract doctor, refby, and sponsor from refId
    const consultantId = filterObj?.doctor;
    const refbyId = filterObj?.refby;
    const sponsorId = filterObj?.sponsor;

    // Filter by date range if specified
    if (filterObj?.from_date) {
      const date = new Date(filterObj.from_date);
      date.setHours(0, 0, 0, 0);
      condition.date = { $gte: date };
    }
    if (filterObj?.to_date) {
      const date = new Date(filterObj.to_date);
      date.setHours(23, 59, 59, 59);
      if (condition.date) {
        condition.date["$lte"] = date;
      } else {
        condition.date = { $lte: date };
      }
    }

    // Fetch patient registration data
    const patientRegisterationData = await PatientRegisterationModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant",
          foreignField: "_id",
          as: "consultant",
        },
      },
      { $unwind: "$consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsor",
        },
      },
      { $unwind: "$sponsor" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "ref_by",
          foreignField: "_id",
          as: "refby",
        },
      },
      { $unwind: "$refby" },
      {
        $project: {
          date: 1,
          createdAt: 1,
          createdBy: 1,
          op_no: 1,
          first_name: 1,
          last_name: 1,
          name_suffix: 1,
          uhid: 1,
          adm_no_date: 1,
          payment_mode: 1,
          chq_card_no: 1,
          consultant: { name: 1, _id: 1 },
          sponsor: { name: 1, _id: 1 },
          refby: { referral_name: 1, _id: 1 },
          reg: 1,
          disc: 1,
          recd: 1,
          bal: 1,
        },
      },
    ]);

    // Apply the 'all' condition: if 'all' is found, bypass the filter for that field
    const opdData = {
      data: patientRegisterationData.filter(
        (item) =>
          (consultantId && consultantId !== "all"
            ? item.consultant._id.toString() === consultantId
            : true) &&
          (sponsorId && sponsorId !== "all"
            ? item.sponsor._id.toString() === sponsorId
            : true) &&
          (refbyId && refbyId !== "all"
            ? item.refby._id.toString() === refbyId
            : true)
      ),
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };

    // Aggregate and calculate stats for opdData
    opdData.data.forEach(({ reg, disc, recd, bal }) => {
      opdData.stats.bill_amt += reg;
      opdData.stats.bal_amt += bal;
      opdData.stats.disc_amt += disc;
      opdData.stats.recd_amt += recd;
    });

    // Fetch opd billing data
    const opdBilling = await OpdBillingModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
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
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "patient.ref_by",
          foreignField: "_id",
          as: "patient.refby",
        },
      },
      { $unwind: "$patient.refby" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_details",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "listestmaster_details",
        },
      },
      {
        $addFields: {
          combinedServiceDetails: {
            $map: {
              input: "$service_items",
              as: "item",
              in: {
                $let: {
                  vars: {
                    serviceDetail: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$service_details",
                            as: "service",
                            cond: { $eq: ["$$service._id", "$$item.service"] },
                          },
                        },
                        0,
                      ],
                    },
                    listestmasterDetail: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$listestmaster_details",
                            as: "list",
                            cond: { $eq: ["$$list._id", "$$item.service"] },
                          },
                        },
                        0,
                      ],
                    },
                  },
                  in: {
                    $cond: {
                      if: { $ifNull: ["$$serviceDetail.service_name", false] },
                      then: {
                        service_name: "$$serviceDetail.service_name",
                        _id: "$$serviceDetail._id",
                      },
                      else: {
                        service_name: "$$listestmasterDetail.test_name",
                        _id: "$$listestmasterDetail._id",
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      {
        $project: {
          date: 1,
          createdAt: 1,
          createdBy: 1,
          uhid: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          total_recd: 1,
          disc_amt: 1,
          total_amt: 1,
          service_items: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            adm_no_date: 1,
            last_name: 1,
            consultant: { name: 1, _id: 1 },
            sponsor: { name: 1, _id: 1 },
            refby: { referral_name: 1, _id: 1 },
          },
          combinedServiceDetails: 1,
        },
      },
    ]);

    // Apply the 'all' condition: if 'all' is found, bypass the filter for that field
    const opdBillingData = {
      data: opdBilling.filter(
        (item) =>
          (consultantId && consultantId !== "all"
            ? item.patient.consultant._id.toString() === consultantId
            : true) &&
          (sponsorId && sponsorId !== "all"
            ? item.patient.sponsor._id.toString() === sponsorId
            : true) &&
          (refbyId && refbyId !== "all"
            ? item.patient.refby._id.toString() === refbyId
            : true)
      ),
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };

    // Aggregate and calculate stats for opdBillingData
    opdBillingData.data.forEach((data) => {
      opdBillingData.stats.bal_amt += data.balance_amt;
      opdBillingData.stats.disc_amt += data.disc_amt;
      opdBillingData.stats.bill_amt += data.total_amt;
      opdBillingData.stats.recd_amt += data.total_recd;
    });

    // Send the response with the filtered and aggregated data
    res.status(200).json({
      success: true,
      data: { opdData, opdBillingData },
    });
  } catch (err) {
    console.log(err);
    res
      .status(400)
      .send(
        "Failed to get Doctor Wise Opd And Procedures Report Print Details"
      );
  }
};

exports.getServicePackageReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);

    const condition = {
      status: { $in: ["active", "default"] },
    };
    if (filterObj?.package) {
      condition._id = new mongoose.Types.ObjectId(filterObj.package);
    }
    if (filterObj?.group) {
      condition.main_group = new mongoose.Types.ObjectId(filterObj.group);
    }

    const data = await ServiceMastersModel.aggregate([
      {
        $match: condition,
      },
      {
        $lookup: {
          from: "groups",
          localField: "main_group",
          foreignField: "_id",
          as: "main_group",
        },
      },
      {
        $unwind: {
          path: "$main_group",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "subgroups",
          localField: "sub_group",
          foreignField: "_id",
          as: "sub_group",
        },
      },
      {
        $unwind: {
          path: "$sub_group",
          preserveNullAndEmptyArrays: true,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Service Master Report Details");
  }
};

exports.getServiceRegisterReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    console.log(refId, "REFID IS HERE.............");
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };
    if (filterObj?.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      condition.date = { $gte: fromDate };
    }
    if (filterObj?.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      condition.date = { ...condition.date, $lte: toDate };
    }
    const refServiceIds =
      filterObj?.service && filterObj.service.trim()
        ? filterObj.service
          .split(",")
          .map((id) => id.trim())
          .filter((id) => id)
          .map((id) => new mongoose.Types.ObjectId(id))
        : [];

    const refMainGroupIds =
      filterObj?.group && filterObj.group.trim()
        ? filterObj.group
          .split(",")
          .map((id) => id.trim())
          .filter((id) => id)
          .map((id) => new mongoose.Types.ObjectId(id))
        : [];

    const responseData = {
      indoorServiceData: null,
      opdServiceData: null,
    };
    if (
      filterObj?.billing_type === "IPD" ||
      filterObj?.billing_type === "ALL"
    ) {
      const indoorServiceList = await IndoorServiceModel.aggregate([
        { $match: condition },
        {
          $addFields: {
            total_recd: { $add: ["$rec_amt_1", "$rec_amt_2"] },
          },
        },
        {
          $lookup: {
            from: "indoorregisterations",
            localField: "ipd_no",
            foreignField: "ipd_no",
            as: "indoorRegisteration",
          },
        },
        { $unwind: "$indoorRegisteration" },
        {
          $lookup: {
            from: "patientregisterations",
            localField: "indoorRegisteration.uhid",
            foreignField: "uhid",
            as: "patient",
          },
        },
        { $unwind: "$patient" },
        {
          $lookup: {
            from: "doctors",
            localField: "patient.consultant",
            foreignField: "_id",
            as: "patient.consultant",
          },
        },
        { $unwind: "$patient.consultant" },
        {
          $lookup: {
            from: "sponsors",
            localField: "patient.sponsor",
            foreignField: "_id",
            as: "patient.sponsor",
          },
        },
        { $unwind: "$patient.sponsor" },
        { $unwind: "$service_items" },

        // Match service items by service id if refServiceIds are provided
        {
          $match: {
            ...(refServiceIds.length > 0 && {
              "service_items.service": { $in: refServiceIds },
            }),
          },
        },
        {
          $lookup: {
            from: "servicemasters",
            localField: "service_items.service",
            foreignField: "_id",
            as: "serviceMaster",
          },
        },
        { $unwind: "$serviceMaster" },

        // 🔍 New Match Stage for Filtering by Main Group (refMainGroupIds)
        {
          $match: {
            ...(refMainGroupIds.length > 0 && {
              "serviceMaster.main_group": { $in: refMainGroupIds },
            }),
          },
        },

        {
          $group: {
            _id: "$_id",
            doc: { $first: "$$ROOT" },
            service_items: { $push: "$service_items" },
            service_details: { $push: "$serviceMaster" },
          },
        },
        {
          $replaceRoot: {
            newRoot: {
              $mergeObjects: [
                "$doc",
                {
                  service_items: "$service_items",
                  service_details: "$service_details",
                },
              ],
            },
          },
        },
        {
          $project: {
            date: 1,
            billing_date: 1,
            ipd_no: 1,
            createdAt: 1,
            createdBy: 1,
            pay_mode: 1,
            cheque_no: 1,
            balance_amt: 1,
            total_recd: 1,
            disc_amt: 1,
            total_amt: 1,
            patient: {
              name_suffix: 1,
              first_name: 1,
              last_name: 1,
              uhid: 1,
              consultant: { name: 1 },
              sponsor: { name: 1 },
            },
            service_items: 1,
            service_details: {
              _id: 1,
              service_name: 1,
              main_group: 1,
              sub_group: 1,
            },
          },
        },
      ]);

      const mappedIndoorServiceData = indoorServiceList.map((serviceData) => ({
        _id: serviceData._id,
        ipd_no: serviceData.ipd_no,
        date: serviceData.date,
        balance_amt: serviceData.balance_amt,
        disc_amt: serviceData.disc_amt,
        total_amt: serviceData.total_amt,
        total_recd: serviceData.total_recd,
        patient: serviceData.patient,
        service_items: serviceData.service_items,
        service_detail: serviceData.service_details,
      }));

      const stats = { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 };
      mappedIndoorServiceData.forEach((data) => {
        stats.bill_amt += data.total_amt || 0;
        stats.disc_amt += data.disc_amt || 0;
        stats.recd_amt += data.total_recd || 0;
        stats.bal_amt += data.balance_amt || 0;
      });

      responseData.indoorServiceData = {
        data: mappedIndoorServiceData,
        stats,
      };
    }

    if (
      filterObj?.billing_type === "OPD" ||
      filterObj?.billing_type === "ALL"
    ) {
      const opdServiceList = await OpdBillingModel.aggregate([
        { $match: condition },
        {
          $addFields: {
            total_recd: { $add: ["$rec_amt_1", "$rec_amt_2"] },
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
        { $unwind: "$patient" },
        {
          $lookup: {
            from: "doctors",
            localField: "patient.consultant",
            foreignField: "_id",
            as: "patient.consultant",
          },
        },
        { $unwind: "$patient.consultant" },
        {
          $lookup: {
            from: "sponsors",
            localField: "patient.sponsor",
            foreignField: "_id",
            as: "patient.sponsor",
          },
        },
        { $unwind: "$patient.sponsor" },
        { $unwind: "$service_items" },

        // Optional filter by service ID
        {
          $match: {
            ...(refServiceIds.length > 0 && {
              "service_items.service": { $in: refServiceIds },
            }),
          },
        },
        {
          $lookup: {
            from: "servicemasters",
            localField: "service_items.service",
            foreignField: "_id",
            as: "serviceMaster",
          },
        },
        { $unwind: "$serviceMaster" },

        // 🔍 Filter by main_group if refMainGroupIds is provided
        {
          $match: {
            ...(refMainGroupIds.length > 0 && {
              "serviceMaster.main_group": { $in: refMainGroupIds },
            }),
          },
        },

        {
          $group: {
            _id: "$_id",
            doc: { $first: "$$ROOT" },
            service_items: { $push: "$service_items" },
            service_details: { $push: "$serviceMaster" },
          },
        },
        {
          $replaceRoot: {
            newRoot: {
              $mergeObjects: [
                "$doc",
                {
                  service_items: "$service_items",
                  service_details: "$service_details",
                },
              ],
            },
          },
        },
        {
          $project: {
            date: 1,
            billing_date: 1,
            createdAt: 1,
            createdBy: 1,
            pay_mode: 1,
            cheque_no: 1,
            balance_amt: 1,
            total_recd: 1,
            disc_amt: 1,
            total_amt: 1,
            patient: {
              name_suffix: 1,
              first_name: 1,
              last_name: 1,
              uhid: 1,
              consultant: { name: 1 },
              sponsor: { name: 1 },
            },
            service_items: 1,
            service_details: {
              _id: 1,
              service_name: 1,
              main_group: 1,
              sub_group: 1,
            },
          },
        },
      ]);

      const mappedopdServiceData = opdServiceList.map((serviceData) => ({
        _id: serviceData._id,
        date: serviceData.date,
        balance_amt: serviceData.balance_amt,
        disc_amt: serviceData.disc_amt,
        total_amt: serviceData.total_amt,
        total_recd: serviceData.total_recd,
        patient: serviceData.patient,
        service_items: serviceData.service_items,
        service_detail: serviceData.service_details,
      }));

      const stats = { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 };
      mappedopdServiceData.forEach((data) => {
        stats.bill_amt += data.total_amt || 0;
        stats.disc_amt += data.disc_amt || 0;
        stats.recd_amt += data.total_recd || 0;
        stats.bal_amt += data.balance_amt || 0;
      });

      responseData.opdServiceData = {
        data: mappedopdServiceData,
        stats,
      };
    }

    res.status(200).json({
      success: true,
      data: responseData,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to get Service Register Print Details");
  }
};

exports.getConsultantRevenueAnalysisPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };
    if (filterObj?.from_date) {
      const date = new Date(filterObj.from_date);
      date.setHours(0, 0, 0, 0);
      condition.date = { $gte: date };
    }
    if (filterObj?.to_date) {
      const date = new Date(filterObj.to_date);
      date.setHours(23, 59, 59, 59);
      if (condition.date) {
        condition.date["$lte"] = date;
      } else {
        condition.date = { $lte: date };
      }
    }

    const patientRegisterationData = await PatientRegisterationModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant",
          foreignField: "_id",
          as: "consultant",
        },
      },
      { $unwind: "$consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsor",
        },
      },
      { $unwind: "$sponsor" },
      {
        $project: {
          date: 1,
          createdAt: 1,
          op_no: 1,
          first_name: 1,
          last_name: 1,
          name_suffix: 1,
          uhid: 1,
          adm_no_date: 1,
          payment_mode: 1,
          chq_card_no: 1,
          consultant: { name: 1 },
          sponsor: { name: 1 },
          reg: 1,
          disc: 1,
          recd: 1,
          bal: 1,
        },
      },
    ]);
    const opdData = {
      data: patientRegisterationData,
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };
    patientRegisterationData.forEach(({ reg, disc, recd, bal }) => {
      opdData.stats.bill_amt += reg;
      opdData.stats.bal_amt += bal;
      opdData.stats.disc_amt += disc;
      opdData.stats.recd_amt += recd;
    });
    const opdBilling = await OpdBillingModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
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
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters", // Assuming services collection
          localField: "service_items.service", // Field in service_items array to match
          foreignField: "_id", // Foreign field in services collection
          as: "service_details", // Store matched service details in this field
        },
      },

      // Lookup for listestmasters (listestmasters collection)
      {
        $lookup: {
          from: "listestmasters", // Assuming listestmasters collection
          localField: "service_items.service", // Field in service_items to match
          foreignField: "_id", // Foreign field in listestmasters collection
          as: "listestmaster_details", // Store matched listestmasters details
        },
      },

      {
        $addFields: {
          combinedServiceDetails: {
            $map: {
              input: "$service_items", // Loop through service_items array
              as: "item",
              in: {
                $let: {
                  vars: {
                    serviceDetail: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$service_details",
                            as: "service",
                            cond: { $eq: ["$$service._id", "$$item.service"] },
                          },
                        },
                        0,
                      ],
                    },
                    listestmasterDetail: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$listestmaster_details",
                            as: "list",
                            cond: { $eq: ["$$list._id", "$$item.service"] },
                          },
                        },
                        0,
                      ],
                    },
                  },
                  in: {
                    $cond: {
                      if: { $ifNull: ["$$serviceDetail.service_name", false] },
                      then: {
                        // If service name found, return both service_name and _id
                        service_name: "$$serviceDetail.service_name",
                        _id: "$$serviceDetail._id",
                      },
                      else: {
                        // Otherwise return test_name and _id from listestmasters
                        service_name: "$$listestmasterDetail.test_name",
                        _id: "$$listestmasterDetail._id",
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      {
        $project: {
          date: 1,
          createdAt: 1,
          uhid: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          total_recd: 1,
          disc_amt: 1,
          total_amt: 1,
          service_items: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            adm_no_date: 1,
            last_name: 1,
            department: {
              _id: 1,
            },
            consultant: {
              name: 1,
              _id: 1,
            },
            sponsor: { name: 1, _id: 1 },
          },
          combinedServiceDetails: 1, // The combined result of services or tests
        },
      },
    ]);

    const opdBillingData = {
      data: opdBilling,
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };

    opdBilling.forEach((data) => {
      opdBillingData.stats.bal_amt += data.balance_amt;
      opdBillingData.stats.disc_amt += data.disc_amt;
      opdBillingData.stats.bill_amt += data.total_amt;
      opdBillingData.stats.recd_amt += data.total_recd;
    });

    const indoorServiceList = await IndoorServiceModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
        },
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "departments",
          localField: "indoorRegisteration.consultant_detail.department",
          foreignField: "_id",
          as: "department",
        },
      },
      { $unwind: "$department" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "serviceDetails",
        },
      },
      // Lookup for test details from listestmasters
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "testDetails",
        },
      },
      // Combine both serviceDetails and testDetails arrays into one array
      {
        $addFields: {
          combinedServiceDetails: {
            $concatArrays: [
              {
                $map: {
                  input: "$serviceDetails",
                  as: "service",
                  in: {
                    _id: "$$service._id",
                    service_name: "$$service.service_name", // Modify to include only necessary fields
                  },
                },
              },
              {
                $map: {
                  input: "$testDetails",
                  as: "test",
                  in: {
                    _id: "$$test._id",
                    test_name: "$$test.test_name", // Modify to include only necessary fields
                  },
                },
              },
            ],
          },
        },
      },
      {
        $project: {
          date: 1,
          billing_date: 1,
          ipd_no: 1,
          department: {
            _id: 1,
          },
          createdAt: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          total_recd: 1,
          disc_amt: 1,
          service_items: 1,
          total_amt: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            uhid: 1,

            consultant: { name: 1, _id: 1 },
            sponsor: { name: 1, _id: 1 },
          },
          combinedServiceDetails: 1,
        },
      },
    ]);

    const indoorServiceData = {
      data: indoorServiceList,
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };

    indoorServiceList.forEach((data) => {
      indoorServiceData.stats.bal_amt += data.balance_amt;
      indoorServiceData.stats.disc_amt += data.disc_amt;
      indoorServiceData.stats.bill_amt += data.total_amt;
      indoorServiceData.stats.recd_amt += data.total_recd;
    });

    res.status(200).json({
      success: true,
      data: { opdBillingData, indoorServiceData, opdData },
    });
  } catch (err) {
    console.log(err);
    res
      .status(400)
      .send("Failed to get Consultant Revenue Analysis Report Print Details");
  }
};

exports.getGstReportPdfPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    let filterObj;
    try {
      filterObj = JSON.parse(refId);
    } catch (e) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid refId format" });
    }

    const condition = {};
    if (filterObj.report === "gst_purchase_register") {
      if (filterObj.from_date) {
        const fromDate = new Date(filterObj.from_date);
        fromDate.setHours(0, 0, 0, 0);
        condition.grn_date = { $gte: fromDate };
      }

      if (filterObj.to_date) {
        const toDate = new Date(filterObj.to_date);
        toDate.setHours(23, 59, 59, 999);
        condition.grn_date = condition.grn_date || {};
        condition.grn_date.$lte = toDate;
      }
      const data = await GoodReceiptNote.aggregate([
        { $match: condition },
        {
          $lookup: {
            from: "suppliers",
            localField: "supplier",
            foreignField: "_id",
            as: "supplierDetails",
          },
        },
        {
          $lookup: {
            from: "locations",
            localField: "location",
            foreignField: "_id",
            as: "locationDetails",
          },
        },
        {
          $lookup: {
            from: "pharmacyproductmasters",
            localField: "add_details.product",
            foreignField: "_id",
            as: "productDetails",
          },
        },
        {
          $project: {
            grn_no: { $ifNull: ["$cnt", "-"] },
            grn_date: { $ifNull: ["$grn_date", "-"] },
            invoice_no: { $ifNull: ["$invoice_no", "-"] },
            product_type: { $ifNull: ["$product_type", "-"] },
            supplier: {
              $ifNull: [{ $arrayElemAt: ["$supplierDetails.name", 0] }, "-"],
            },
            invoice_from: { $ifNull: ["$invoice_from", "-"] },
            invoice_date: { $ifNull: ["$invoice_date", "-"] },
            location: {
              $ifNull: [{ $arrayElemAt: ["$locationDetails.name", 0] }, "-"],
            },
            total_qty: { $ifNull: ["$total_qty", "0"] },
            total_amt: { $ifNull: ["$total_amt", "0"] },
            round_off: { $ifNull: ["$round_off", "0"] },
            net_amt: { $ifNull: ["$net_amt", "0"] },
            remarks: { $ifNull: ["$remarks", "-"] },
            createdBy: { $ifNull: ["$createdBy", "-"] },
            createdAt: { $ifNull: ["$createdAt", "-"] },
            add_details: {
              $map: {
                input: "$add_details",
                as: "detail",
                in: {
                  product_id: { $ifNull: ["$$detail.product", "-"] },
                  po_qty: { $ifNull: ["$$detail.po_qty", "0"] },
                  dis_amt: { $ifNull: ["$$detail.dis_amt", "0"] },
                  bill_qty: { $ifNull: ["$$detail.bill_qty", "0"] },
                  free_qty: { $ifNull: ["$$detail.free_qty", "0"] },
                  loose_qty: { $ifNull: ["$$detail.loose_qty", "0"] },
                  rec_qty: { $ifNull: ["$$detail.rec_qty", "0"] },
                  rate: { $ifNull: ["$$detail.rate", "0"] },
                  amount: { $ifNull: ["$$detail.amount", "0"] },
                  dis_percent: { $ifNull: ["$$detail.dis_percent", "0"] },
                  taxable: { $ifNull: ["$$detail.taxable", "0"] },
                  batch_no: { $ifNull: ["$$detail.batch_no", "-"] },
                  packing: { $ifNull: ["$$detail.packing", "0"] },
                  conversion: { $ifNull: ["$$detail.conversion", "0"] },
                  mfg_date: {
                    $ifNull: [
                      {
                        $dateToString: {
                          format: "%Y-%m-%d",
                          date: "$$detail.mfg_date",
                        },
                      },
                      "-",
                    ],
                  },
                  exp_date: {
                    $ifNull: [
                      {
                        $dateToString: {
                          format: "%Y-%m-%d",
                          date: "$$detail.exp_date",
                        },
                      },
                      "-",
                    ],
                  },
                  mrp: { $ifNull: ["$$detail.mrp", "0"] },
                  sal_rate: { $ifNull: ["$$detail.sal_rate", "0"] },
                  sal_dis: { $ifNull: ["$$detail.sal_dis", "-"] },
                  hsn_code: { $ifNull: ["$$detail.hsn_code", "-"] },
                  gst: { $ifNull: ["$$detail.gst", "0"] },
                  sgst: { $ifNull: ["$$detail.sgst", "0"] },
                  cgst: { $ifNull: ["$$detail.cgst", "0"] },
                  igst: { $ifNull: ["$$detail.igst", "0"] },
                  net_amt: { $ifNull: ["$$detail.net_amt", "0"] },
                  product_name: {
                    $ifNull: [
                      {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$productDetails",
                              as: "product",
                              cond: {
                                $eq: ["$$product._id", "$$detail.product"],
                              },
                            },
                          },
                          0,
                        ],
                      },
                      { name: "-" },
                    ],
                  },
                },
              },
            },
          },
        },
      ]);
      if (!data || data.length === 0) {
        return res
          .status(404)
          .json({ success: false, message: "No GRN data found" });
      }
      const results = data.map((entry) => {
        return {
          grn_no: entry.grn_no,
          grn_date: entry.grn_date,
          invoice_no: entry.invoice_no,
          product_type: entry.product_type,
          supplier: entry.supplier,
          invoice_from: entry.invoice_from,
          invoice_date: entry.invoice_date,
          location: entry.location,
          total_qty: entry.total_qty,
          total_amt: entry.total_amt,
          round_off: entry.round_off,
          net_amt: entry.net_amt,
          remarks: entry.remarks,
          createdBy: entry.createdBy,
          createdAt: entry.createdAt,
          add_details: entry.add_details.map((detail) => {
            const amount = parseFloat(detail.amount) || 0;
            const dis_amt = parseFloat(detail.dis_amt) || 0;
            const gst = parseFloat(detail.gst) || 0;
            const taxable = amount - dis_amt;
            const tax_amt = (taxable * gst) / 100;
            const cgst = tax_amt / 2;
            const sgst = tax_amt / 2;
            const total_with_tax = taxable + tax_amt;
            return {
              product_name: detail?.product_name?.main?.name || "-",
              bill_qty: detail.bill_qty,
              rate: detail.rate,
              amount: amount.toFixed(2),
              dis_amt: dis_amt.toFixed(2),
              taxable: taxable.toFixed(2),
              gst: gst.toFixed(2),
              cgst: cgst.toFixed(2),
              sgst: sgst.toFixed(2),
              hsn_code: detail.hsn_code,
              batch_no: detail.batch_no,
              exp_date: detail.exp_date,
              mfg_date: detail.mfg_date,
              mrp: detail.mrp,
              total_with_tax: total_with_tax.toFixed(2),
            };
          }),
        };
      });
      return res.status(200).json({ success: true, data: results });
    } else if (filterObj.report === "gst_purchase_return_register") {
      if (filterObj.from_date) {
        const fromDate = new Date(filterObj.from_date);
        fromDate.setHours(0, 0, 0, 0);
        condition.createdAt = { $gte: fromDate };
      }
      if (filterObj.to_date) {
        const toDate = new Date(filterObj.to_date);
        toDate.setHours(23, 59, 59, 999);
        condition.createdAt = condition.createdAt || {};
        condition.createdAt.$lte = toDate;
      }
      const PurchaseReturnData = await PurchaseReturn.aggregate([
        { $match: condition },
        {
          $lookup: {
            from: "pharmacyproductmasters",
            localField: "add_details.product",
            foreignField: "_id",
            as: "addDetailsInfo",
          },
        },
        {
          $project: {
            ret_no: { $ifNull: ["$ret_no", "-"] },
            sale_mode: { $ifNull: ["$sale_mode", "-"] },
            pay_mode: { $ifNull: ["$pay_mode", "-"] },
            product_type: { $ifNull: ["$product_type", "-"] },
            patient_name: {
              $ifNull: [{ $arrayElemAt: ["$patientDetails.name", 0] }, "-"],
            },
            doctor_name: {
              $ifNull: [{ $arrayElemAt: ["$doctorDetails.name", 0] }, "-"],
            },
            total_amt: { $ifNull: ["$taxDetails.total_amt", "0"] },
            total_recpt: { $ifNull: ["$taxDetails.total_recpt", "0"] },
            balance: { $ifNull: ["$taxDetails.balance", "0"] },
            createdBy: { $ifNull: ["$createdBy", "-"] },
            createdAt: { $ifNull: ["$createdAt", "-"] },
            add_details: {
              $map: {
                input: "$add_details",
                as: "detail",
                in: {
                  product_name: {
                    $ifNull: [
                      {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$addDetailsInfo",
                              as: "product",
                              cond: {
                                $eq: ["$$product._id", "$$detail.product"],
                              },
                            },
                          },
                          0,
                        ],
                      },
                      { name: "-" },
                    ],
                  },
                  bill_qty: { $ifNull: ["$$detail.bill_qty", "0"] },
                  rate: { $ifNull: ["$$detail.rate", "0"] },
                  amount: { $ifNull: ["$$detail.amount", "0"] },
                  gst: { $ifNull: ["$$detail.gst", "0"] },
                  hsn_code: { $ifNull: ["$$detail.hsn_code", "-"] },
                  batch_no: { $ifNull: ["$$detail.batch_no", "-"] },
                  mrp: { $ifNull: ["$$detail.mrp", "0"] },
                  disc_amt: { $ifNull: ["$$detail.dis_amt", "0"] },
                  exp_date: { $ifNull: ["$$detail.exp_date", "0"] },
                },
              },
            },
          },
        },
      ]);
      if (!PurchaseReturnData || PurchaseReturn.length === 0) {
        return res
          .status(404)
          .json({ success: false, message: "No Purchase Return  data found" });
      }
      const results = PurchaseReturnData.map((entry) => ({
        inv_no: entry.ret_no,
        sale_mode: entry.sale_mode,
        pay_mode: entry.pay_mode,
        product_type: entry.product_type,
        patient_name: entry.patient_name,
        doctor_name: entry.doctor_name,
        total_amt: entry.total_amt,
        total_recpt: entry.total_recpt,
        balance: entry.balance,
        createdBy: entry.createdBy,
        createdAt: entry.createdAt,
        add_details: entry.add_details.map((detail) => {
          const amount = parseFloat(detail.amount) || 0;
          const dis_amt = parseFloat(detail.dis_amt) || 0;
          const gst = parseFloat(detail.gst) || 0;
          const taxable = amount - dis_amt;
          const tax_amt = (taxable * gst) / 100;
          const cgst = tax_amt / 2;
          const sgst = tax_amt / 2;
          const total_with_tax = taxable + tax_amt;
          return {
            product_name: detail?.product_name?.main?.name || "-",
            bill_qty: detail.bill_qty,
            rate: detail.rate,
            amount: amount.toFixed(2),
            dis_amt: dis_amt.toFixed(2),
            taxable: taxable.toFixed(2),
            gst: gst.toFixed(2),
            cgst: cgst.toFixed(2),
            sgst: sgst.toFixed(2),
            hsn_code: detail.hsn_code,
            batch_no: detail.batch_no,
            exp_date: detail.exp_date,
            mfg_date: detail.mfg_date,
            mrp: detail.mrp,
            total_with_tax: total_with_tax.toFixed(2),
          };
        }),
      }));
      return res.status(200).json({ success: true, data: results });
    } else if (filterObj.report === "gst_sale_register") {
      if (filterObj.from_date) {
        const fromDate = new Date(filterObj.from_date);
        fromDate.setHours(0, 0, 0, 0);
        condition.createdAt = { $gte: fromDate };
      }
      if (filterObj.to_date) {
        const toDate = new Date(filterObj.to_date);
        toDate.setHours(23, 59, 59, 999);
        condition.createdAt = condition.createdAt || {};
        condition.createdAt.$lte = toDate;
      }
      const retailSaleData = await RetailSalePos.aggregate([
        { $match: condition },
        {
          $lookup: {
            from: "pharmacyproductmasters",
            localField: "productDetails.product",
            foreignField: "_id",
            as: "productDetailsInfo",
          },
        },
        {
          $project: {
            inv_no: { $ifNull: ["$inv_no", "-"] },
            sale_mode: { $ifNull: ["$sale_mode", "-"] },
            pay_mode: { $ifNull: ["$pay_mode", "-"] },
            product_type: { $ifNull: ["$product_type", "-"] },
            patient_name: {
              $ifNull: [{ $arrayElemAt: ["$patientDetails.name", 0] }, "-"],
            },
            doctor_name: {
              $ifNull: [{ $arrayElemAt: ["$doctorDetails.name", 0] }, "-"],
            },
            total_amt: { $ifNull: ["$taxDetails.total_amt", "0"] },
            total_recpt: { $ifNull: ["$taxDetails.total_recpt", "0"] },
            balance: { $ifNull: ["$taxDetails.balance", "0"] },
            createdBy: { $ifNull: ["$createdBy", "-"] },
            createdAt: { $ifNull: ["$createdAt", "-"] },
            add_details: {
              $map: {
                input: "$productDetails",
                as: "detail",
                in: {
                  product_name: {
                    $ifNull: [
                      {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$productDetailsInfo",
                              as: "product",
                              cond: {
                                $eq: ["$$product._id", "$$detail.product"],
                              },
                            },
                          },
                          0,
                        ],
                      },
                      { name: "-" },
                    ],
                  },
                  bill_qty: { $ifNull: ["$$detail.bill_qty", "0"] },
                  rate: { $ifNull: ["$$detail.rate", "0"] },
                  amount: { $ifNull: ["$$detail.amount", "0"] },
                  gst: { $ifNull: ["$$detail.gst", "0"] },
                  hsn_code: { $ifNull: ["$$detail.hsn_code", "-"] },
                  batch_no: { $ifNull: ["$$detail.batch_no", "-"] },
                  mrp: { $ifNull: ["$$detail.mrp", "0"] },
                  disc_amt: { $ifNull: ["$$detail.disc_amt", "0"] },
                  exp_date: { $ifNull: ["$$detail.exp_date", "0"] },
                },
              },
            },
          },
        },
      ]);
      if (!retailSaleData || retailSaleData.length === 0) {
        return res
          .status(404)
          .json({ success: false, message: "No retail sale data found" });
      }
      const results = retailSaleData.map((entry) => ({
        inv_no: entry.inv_no,
        sale_mode: entry.sale_mode,
        pay_mode: entry.pay_mode,
        product_type: entry.product_type,
        patient_name: entry.patient_name,
        doctor_name: entry.doctor_name,
        total_amt: entry.total_amt,
        total_recpt: entry.total_recpt,
        balance: entry.balance,
        createdBy: entry.createdBy,
        createdAt: entry.createdAt,
        add_details: entry.add_details.map((detail) => {
          const amount = parseFloat(detail.amount) || 0;
          const dis_amt = parseFloat(detail.disc_amt) || 0;
          const gst = parseFloat(detail.gst) || 0;
          const taxable = amount - dis_amt;
          const tax_amt = (taxable * gst) / 100;
          const cgst = tax_amt / 2;
          const sgst = tax_amt / 2;
          const total_with_tax = taxable + tax_amt;
          return {
            product_name: detail?.product_name?.main?.name || "-",
            bill_qty: detail.bill_qty,
            rate: detail.rate,
            amount: amount.toFixed(2),
            dis_amt: dis_amt.toFixed(2),
            taxable: taxable.toFixed(2),
            gst: gst.toFixed(2),
            cgst: cgst.toFixed(2),
            sgst: sgst.toFixed(2),
            hsn_code: detail.hsn_code,
            batch_no: detail.batch_no,
            exp_date: detail.exp_date,
            mfg_date: detail.mfg_date,
            mrp: detail.mrp,
            total_with_tax: total_with_tax.toFixed(2),
          };
        }),
      }));

      const indoormedicineissueData = await IndentMedicineIssue.aggregate([
        { $match: condition },
        {
          $lookup: {
            from: "pharmacyproductmasters",
            localField: "productDetails.product",
            foreignField: "_id",
            as: "productDetailsInfo",
          },
        },
        {
          $project: {
            inv_no: { $ifNull: ["$inv_no", "-"] },
            sale_mode: { $ifNull: ["$sale_mode", "-"] },
            pay_mode: { $ifNull: ["$pay_mode", "-"] },
            product_type: { $ifNull: ["$product_type", "-"] },
            patient_name: {
              $ifNull: [{ $arrayElemAt: ["$patientDetails.name", 0] }, "-"],
            },
            doctor_name: {
              $ifNull: [{ $arrayElemAt: ["$doctorDetails.name", 0] }, "-"],
            },
            total_amt: { $ifNull: ["$taxDetails.total_amt", "0"] },
            total_recpt: { $ifNull: ["$taxDetails.total_recpt", "0"] },
            balance: { $ifNull: ["$taxDetails.balance", "0"] },
            createdBy: { $ifNull: ["$createdBy", "-"] },
            createdAt: { $ifNull: ["$createdAt", "-"] },
            add_details: {
              $map: {
                input: "$productDetails",
                as: "detail",
                in: {
                  product_name: {
                    $ifNull: [
                      {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$productDetailsInfo",
                              as: "product",
                              cond: {
                                $eq: ["$$product._id", "$$detail.product"],
                              },
                            },
                          },
                          0,
                        ],
                      },
                      { name: "-" },
                    ],
                  },
                  bill_qty: { $ifNull: ["$$detail.bill_qty", "0"] },
                  rate: { $ifNull: ["$$detail.rate", "0"] },
                  amount: { $ifNull: ["$$detail.amount", "0"] },
                  gst: { $ifNull: ["$$detail.gst", "0"] },
                  hsn_code: { $ifNull: ["$$detail.hsn_code", "-"] },
                  batch_no: { $ifNull: ["$$detail.batch_no", "-"] },
                  mrp: { $ifNull: ["$$detail.mrp", "0"] },
                  disc_amt: { $ifNull: ["$$detail.disc_amt", "0"] },
                  exp_date: { $ifNull: ["$$detail.exp_date", "0"] },
                },
              },
            },
          },
        },
      ]);
      if (!retailSaleData || retailSaleData.length === 0) {
        return res
          .status(404)
          .json({ success: false, message: "No retail sale data found" });
      }
      const indoorData = indoormedicineissueData.map((entry) => ({
        inv_no: entry.inv_no,
        sale_mode: entry.sale_mode,
        pay_mode: entry.pay_mode,
        product_type: entry.product_type,
        patient_name: entry.patient_name,
        doctor_name: entry.doctor_name,
        total_amt: entry.total_amt,
        total_recpt: entry.total_recpt,
        balance: entry.balance,
        createdBy: entry.createdBy,
        createdAt: entry.createdAt,
        add_details: entry.add_details.map((detail) => {
          const amount = parseFloat(detail.amount) || 0;
          const dis_amt = parseFloat(detail.disc_amt) || 0;
          const gst = parseFloat(detail.gst) || 0;
          const taxable = amount - dis_amt;
          const tax_amt = (taxable * gst) / 100;
          const cgst = tax_amt / 2;
          const sgst = tax_amt / 2;
          const total_with_tax = taxable + tax_amt;
          return {
            product_name: detail?.product_name?.main?.name || "-",
            bill_qty: detail.bill_qty,
            rate: detail.rate,
            amount: amount.toFixed(2),
            dis_amt: dis_amt.toFixed(2),
            taxable: taxable.toFixed(2),
            gst: gst.toFixed(2),
            cgst: cgst.toFixed(2),
            sgst: sgst.toFixed(2),
            hsn_code: detail.hsn_code,
            batch_no: detail.batch_no,
            exp_date: detail.exp_date,
            mfg_date: detail.mfg_date,
            mrp: detail.mrp,
            total_with_tax: total_with_tax.toFixed(2),
          };
        }),
      }));
      return res
        .status(200)
        .json({ success: true, data: { results, indoorData } });
    } else if (filterObj.report === "gst_retail_sale_register") {
      if (filterObj.from_date) {
        const fromDate = new Date(filterObj.from_date);
        fromDate.setHours(0, 0, 0, 0);
        condition.createdAt = { $gte: fromDate };
      }
      if (filterObj.to_date) {
        const toDate = new Date(filterObj.to_date);
        toDate.setHours(23, 59, 59, 999);
        condition.createdAt = condition.createdAt || {};
        condition.createdAt.$lte = toDate;
      }
      const retailSaleData = await RetailSalePos.aggregate([
        { $match: condition },
        {
          $lookup: {
            from: "pharmacyproductmasters",
            localField: "productDetails.product",
            foreignField: "_id",
            as: "productDetailsInfo",
          },
        },
        {
          $project: {
            inv_no: { $ifNull: ["$inv_no", "-"] },
            sale_mode: { $ifNull: ["$sale_mode", "-"] },
            pay_mode: { $ifNull: ["$pay_mode", "-"] },
            product_type: { $ifNull: ["$product_type", "-"] },
            patient_name: {
              $ifNull: [{ $arrayElemAt: ["$patientDetails.name", 0] }, "-"],
            },
            doctor_name: {
              $ifNull: [{ $arrayElemAt: ["$doctorDetails.name", 0] }, "-"],
            },
            total_amt: { $ifNull: ["$taxDetails.total_amt", "0"] },
            total_recpt: { $ifNull: ["$taxDetails.total_recpt", "0"] },
            balance: { $ifNull: ["$taxDetails.balance", "0"] },
            createdBy: { $ifNull: ["$createdBy", "-"] },
            createdAt: { $ifNull: ["$createdAt", "-"] },
            add_details: {
              $map: {
                input: "$productDetails",
                as: "detail",
                in: {
                  product_name: {
                    $ifNull: [
                      {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$productDetailsInfo",
                              as: "product",
                              cond: {
                                $eq: ["$$product._id", "$$detail.product"],
                              },
                            },
                          },
                          0,
                        ],
                      },
                      { name: "-" },
                    ],
                  },
                  bill_qty: { $ifNull: ["$$detail.bill_qty", "0"] },
                  rate: { $ifNull: ["$$detail.rate", "0"] },
                  amount: { $ifNull: ["$$detail.amount", "0"] },
                  gst: { $ifNull: ["$$detail.gst", "0"] },
                  hsn_code: { $ifNull: ["$$detail.hsn_code", "-"] },
                  batch_no: { $ifNull: ["$$detail.batch_no", "-"] },
                  mrp: { $ifNull: ["$$detail.mrp", "0"] },
                  disc_amt: { $ifNull: ["$$detail.disc_amt", "0"] },
                  exp_date: { $ifNull: ["$$detail.exp_date", "0"] },
                },
              },
            },
          },
        },
      ]);
      if (!retailSaleData || retailSaleData.length === 0) {
        return res
          .status(404)
          .json({ success: false, message: "No retail sale data found" });
      }
      const results = retailSaleData.map((entry) => ({
        inv_no: entry.inv_no,
        sale_mode: entry.sale_mode,
        pay_mode: entry.pay_mode,
        product_type: entry.product_type,
        patient_name: entry.patient_name,
        doctor_name: entry.doctor_name,
        total_amt: entry.total_amt,
        total_recpt: entry.total_recpt,
        balance: entry.balance,
        createdBy: entry.createdBy,
        createdAt: entry.createdAt,
        add_details: entry.add_details.map((detail) => {
          const amount = parseFloat(detail.amount) || 0;
          const dis_amt = parseFloat(detail.disc_amt) || 0;
          const gst = parseFloat(detail.gst) || 0;
          const taxable = amount - dis_amt;
          const tax_amt = (taxable * gst) / 100;
          const cgst = tax_amt / 2;
          const sgst = tax_amt / 2;
          const total_with_tax = taxable + tax_amt;
          return {
            product_name: detail?.product_name?.main?.name || "-",
            bill_qty: detail.bill_qty,
            rate: detail.rate,
            amount: amount.toFixed(2),
            dis_amt: dis_amt.toFixed(2),
            taxable: taxable.toFixed(2),
            gst: gst.toFixed(2),
            cgst: cgst.toFixed(2),
            sgst: sgst.toFixed(2),
            hsn_code: detail.hsn_code,
            batch_no: detail.batch_no,
            exp_date: detail.exp_date,
            mfg_date: detail.mfg_date,
            mrp: detail.mrp,
            total_with_tax: total_with_tax.toFixed(2),
          };
        }),
      }));
      return res.status(200).json({ success: true, data: results });
    } else if (filterObj.report === "gst_retail_sale_return_register") {
      if (filterObj.from_date) {
        const fromDate = new Date(filterObj.from_date);
        fromDate.setHours(0, 0, 0, 0);
        condition.createdAt = { $gte: fromDate };
      }
      if (filterObj.to_date) {
        const toDate = new Date(filterObj.to_date);
        toDate.setHours(23, 59, 59, 999);
        condition.createdAt = condition.createdAt || {};
        condition.createdAt.$lte = toDate;
      }
      const retailSaleReturnData = await RetailSaleReturn.aggregate([
        { $match: condition },
        {
          $lookup: {
            from: "pharmacyproductmasters",
            localField: "productDetails.product",
            foreignField: "_id",
            as: "productDetailsInfo",
          },
        },
        {
          $project: {
            ret_no: { $ifNull: ["$ret_no", "-"] },
            sale_mode: { $ifNull: ["$sale_mode", "-"] },
            pay_mode: { $ifNull: ["$pay_mode", "-"] },
            product_type: { $ifNull: ["$product_type", "-"] },
            patient_name: {
              $ifNull: [{ $arrayElemAt: ["$patientDetails.name", 0] }, "-"],
            },
            doctor_name: {
              $ifNull: [{ $arrayElemAt: ["$doctorDetails.name", 0] }, "-"],
            },
            total_amt: { $ifNull: ["$taxDetails.total_amt", "0"] },
            total_recpt: { $ifNull: ["$taxDetails.total_recpt", "0"] },
            balance: { $ifNull: ["$taxDetails.balance", "0"] },
            createdBy: { $ifNull: ["$createdBy", "-"] },
            createdAt: { $ifNull: ["$createdAt", "-"] },
            add_details: {
              $map: {
                input: "$productDetails",
                as: "detail",
                in: {
                  product_name: {
                    $ifNull: [
                      {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$productDetailsInfo",
                              as: "product",
                              cond: {
                                $eq: ["$$product._id", "$$detail.product"],
                              },
                            },
                          },
                          0,
                        ],
                      },
                      { name: "-" },
                    ],
                  },
                  bill_qty: { $ifNull: ["$$detail.bill_qty", "0"] },
                  rate: { $ifNull: ["$$detail.rate", "0"] },
                  amount: { $ifNull: ["$$detail.amount", "0"] },
                  gst: { $ifNull: ["$$detail.gst", "0"] },
                  hsn_code: { $ifNull: ["$$detail.hsn_code", "-"] },
                  batch_no: { $ifNull: ["$$detail.batch_no", "-"] },
                  mrp: { $ifNull: ["$$detail.mrp", "0"] },
                  disc_amt: { $ifNull: ["$$detail.disc_amt", "0"] },
                  exp_date: { $ifNull: ["$$detail.exp_date", "0"] },
                },
              },
            },
          },
        },
      ]);
      if (!retailSaleReturnData || retailSaleReturnData.length === 0) {
        return res
          .status(404)
          .json({ success: false, message: "No retail sale data found" });
      }
      const results = retailSaleReturnData.map((entry) => ({
        inv_no: entry.ret_no,
        sale_mode: entry.sale_mode,
        pay_mode: entry.pay_mode,
        product_type: entry.product_type,
        patient_name: entry.patient_name,
        doctor_name: entry.doctor_name,
        total_amt: entry.total_amt,
        total_recpt: entry.total_recpt,
        balance: entry.balance,
        createdBy: entry.createdBy,
        createdAt: entry.createdAt,
        add_details: entry.add_details.map((detail) => {
          const amount = parseFloat(detail.amount) || 0;
          const dis_amt = parseFloat(detail.disc_amt) || 0;
          const gst = parseFloat(detail.gst) || 0;
          const taxable = amount - dis_amt;
          const tax_amt = (taxable * gst) / 100;
          const cgst = tax_amt / 2;
          const sgst = tax_amt / 2;
          const total_with_tax = taxable + tax_amt;
          return {
            product_name: detail?.product_name?.main?.name || "-",
            bill_qty: detail.bill_qty,
            rate: detail.rate,
            amount: amount.toFixed(2),
            dis_amt: dis_amt.toFixed(2),
            taxable: taxable.toFixed(2),
            gst: gst.toFixed(2),
            cgst: cgst.toFixed(2),
            sgst: sgst.toFixed(2),
            hsn_code: detail.hsn_code,
            batch_no: detail.batch_no,
            exp_date: detail.exp_date,
            mfg_date: detail.mfg_date,
            mrp: detail.mrp,
            total_with_tax: total_with_tax.toFixed(2),
          };
        }),
      }));
      return res.status(200).json({ success: true, data: results });
    } else {
      return res
        .status(400)
        .json({ success: false, message: "Invalid report type" });
    }
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

exports.getUserWiseCollectionSummaryPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    console.log(refId, "REFID");
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };
    if (filterObj?.user && filterObj.user !== "all") {
      condition.createdBy = filterObj.user.trim();
    }
    if (filterObj?.from_date) {
      // const date = new Date(filterObj.from_date);
      const today = getMidnightInIST(filterObj.from_date);
      const date = today instanceof Date ? today : new Date(today);

      condition.date = { $gte: date };
    }
    if (filterObj?.to_date) {
      const today = getEndnightInIST(filterObj.to_date);
      const date = today instanceof Date ? today : new Date(today);
      if (condition.date) {
        condition.date["$lte"] = date;
      } else {
        condition.date = { $lte: date };
      }
    }
    if (filterObj.report !== "user_wise_collection") {
      res.status(200).json({ success: true, data: {} });
      return;
    }
    const patientRegisterationData = await PatientRegisterationModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant",
          foreignField: "_id",
          as: "consultant",
        },
      },
      { $unwind: "$consultant" },
      {
        $lookup: {
          from: "opdtypes",
          localField: "opd_type",
          foreignField: "_id",
          as: "opdtypeData",
        },
      },
      { $unwind: "$opdtypeData" },
      {
        $lookup: {
          from: "sponsors",
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsor",
        },
      },
      { $unwind: "$sponsor" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "ref_by",
          foreignField: "_id",
          as: "ref_by",
        },
      },
      { $unwind: "$ref_by" },
      {
        $project: {
          date: 1,
          dob: 1,
          createdAt: 1,
          createdBy: 1,
          op_no: 1,
          first_name: 1,
          last_name: 1,
          name_suffix: 1,
          uhid: 1,
          adm_no_date: 1,
          payment_mode: 1,
          chq_card_no: 1,
          consultant: { name: 1 },
          sponsor: { name: 1 },
          ref_by: { referral_name: 1 },
          opdtypeData: { type: 1 },
          reg: 1,
          disc: 1,
          recd: 1,
          bal: 1,
        },
      },
    ]);

    // Initialize an object to hold the stats per user
    const opdData = {
      data: patientRegisterationData,
      stats: {
        bill_amt: 0,
        disc_amt: 0,
        recd_amt: 0,
        bal_amt: 0,
        recd_amt_cash: 0,
        recd_amt_bank: 0,
        recd_amt_credit: 0,
        recd_amt_both: 0,
      },
      userStats: {}, // To store amounts by user (createdBy)
    };

    // Iterate through each registration data
    patientRegisterationData.forEach(
      ({ reg, disc, recd, bal, payment_mode, createdBy }) => {
        // Aggregate the total stats
        opdData.stats.bill_amt += reg;
        opdData.stats.bal_amt += bal;
        opdData.stats.disc_amt += disc;
        opdData.stats.recd_amt += recd;

        // Aggregating amounts by payment mode
        if (payment_mode === "CASH") {
          opdData.stats.recd_amt_cash += recd;
        } else if (payment_mode === "Bank") {
          opdData.stats.recd_amt_bank += recd;
        } else if (payment_mode === "Credit") {
          opdData.stats.recd_amt_credit += reg;
        } else if (payment_mode === "Both") {
          opdData.stats.recd_amt_both += recd;
        }

        // Initialize the user entry in the `userStats` if it doesn't exist
        if (!opdData.userStats[createdBy]) {
          opdData.userStats[createdBy] = {
            recd_amt_cash: 0,
            recd_amt_credit: 0,
            recd_amt_both: 0,
            recd_amt_bank: 0,
          };
        }

        // Aggregate the amounts for the specific user (createdBy)
        if (payment_mode === "CASH") {
          opdData.userStats[createdBy].recd_amt_cash += recd;
        } else if (payment_mode === "Bank") {
          opdData.userStats[createdBy].recd_amt_bank += recd;
        } else if (payment_mode === "Credit") {
          opdData.userStats[createdBy].recd_amt_credit += reg;
        } else if (payment_mode === "Both") {
          opdData.userStats[createdBy].recd_amt_both += recd;
        }
      }
    );

    console.log(opdData); // Check the calculated stats by user

    const opdBilling = await OpdBillingModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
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
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "patient.ref_by",
          foreignField: "_id",
          as: "patient.ref_by",
        },
      },
      { $unwind: "$patient.ref_by" },
      {
        $lookup: {
          from: "servicemasters", // Assuming services collection
          localField: "service_items.service", // Field in service_items array to match
          foreignField: "_id", // Foreign field in services collection
          as: "service_details", // Store matched service details in this field
        },
      },

      // Lookup for listestmasters (listestmasters collection)
      {
        $lookup: {
          from: "listestmasters", // Assuming listestmasters collection
          localField: "service_items.service", // Field in service_items to match
          foreignField: "_id", // Foreign field in listestmasters collection
          as: "listestmaster_details", // Store matched listestmasters details
        },
      },

      {
        $addFields: {
          combinedServiceDetails: {
            $map: {
              input: "$service_items", // Loop through service_items array
              as: "item",
              in: {
                $let: {
                  vars: {
                    serviceDetail: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$service_details",
                            as: "service",
                            cond: { $eq: ["$$service._id", "$$item.service"] },
                          },
                        },
                        0,
                      ],
                    },
                    listestmasterDetail: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$listestmaster_details",
                            as: "list",
                            cond: { $eq: ["$$list._id", "$$item.service"] },
                          },
                        },
                        0,
                      ],
                    },
                  },
                  in: {
                    $cond: {
                      if: { $ifNull: ["$$serviceDetail.service_name", false] },
                      then: {
                        // If service name found, return both service_name and _id
                        service_name: "$$serviceDetail.service_name",
                        _id: "$$serviceDetail._id",
                      },
                      else: {
                        // Otherwise return test_name and _id from listestmasters
                        service_name: "$$listestmasterDetail.test_name",
                        _id: "$$listestmasterDetail._id",
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      {
        $project: {
          date: 1,
          createdAt: 1,
          createdBy: 1,
          uhid: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          total_recd: 1,
          disc_amt: 1,
          total_amt: 1,
          service_items: 1,
          patient: {
            name_suffix: 1,
            dob: 1,
            first_name: 1,
            adm_no_date: 1,
            last_name: 1,
            consultant: {
              name: 1,
            },
            sponsor: { name: 1 },
            ref_by: {
              referral_name: 1,
            },
          },
          combinedServiceDetails: 1, // The combined result of services or tests
        },
      },
    ]);

    // Initialize an object to hold the stats per user (createdBy)
    const opdBillingData = {
      data: opdBilling,
      stats: {
        bill_amt: 0,
        disc_amt: 0,
        recd_amt: 0,
        bal_amt: 0,
        recd_amt_cash: 0,
        recd_amt_bank: 0,
        recd_amt_credit: 0,
        recd_amt_both: 0,
      },
      userStats: {}, // To store amounts by user (createdBy)
    };

    // Iterate through each billing record to calculate general and user-specific stats
    opdBilling.forEach((data) => {
      // Sum up the general values
      opdBillingData.stats.bal_amt += data.balance_amt;
      opdBillingData.stats.disc_amt += data.disc_amt;
      opdBillingData.stats.bill_amt += data.total_amt;
      opdBillingData.stats.recd_amt += data.total_recd;

      // Categorize recd_amt by payment_mode
      if (data.pay_mode === "CASH") {
        opdBillingData.stats.recd_amt_cash += data.total_recd;
      } else if (data.pay_mode === "Bank") {
        opdBillingData.stats.recd_amt_bank += data.total_recd;
      } else if (data.pay_mode === "Credit") {
        opdBillingData.stats.recd_amt_credit += data.total_amt;
      } else if (data.pay_mode === "Both") {
        opdBillingData.stats.recd_amt_both += data.total_recd;
      }

      // Aggregate stats for each user based on `createdBy`
      const createdBy = data.createdBy;

      if (!opdBillingData.userStats[createdBy]) {
        opdBillingData.userStats[createdBy] = {
          recd_amt_cash: 0,
          recd_amt_credit: 0,
          recd_amt_both: 0,
          recd_amt_bank: 0,
        };
      }

      // Categorize amounts for each user (createdBy)
      if (data.pay_mode === "CASH") {
        opdBillingData.userStats[createdBy].recd_amt_cash += data.total_recd;
      } else if (data.pay_mode === "Bank") {
        opdBillingData.userStats[createdBy].recd_amt_bank += data.total_recd;
      } else if (data.pay_mode === "Credit") {
        opdBillingData.userStats[createdBy].recd_amt_credit += data.total_amt;
      } else if (data.pay_mode === "Both") {
        opdBillingData.userStats[createdBy].recd_amt_both += data.total_recd;
      }
    });

    const receiptVoucherList = await ReceiptVoucherModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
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
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $project: {
          createdAt: 1,
          createdBy: 1,
          date: 1,
          payment_mode: 1,
          received_amount: 1,
          ipd_no: 1,
          patient: {
            uhid: 1,
            adm_no_date: 1,
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            consultant: { name: 1 },
            sponsor: { name: 1 },
          },
        },
      },
    ]);

    const receiptVoucherData = {
      data: receiptVoucherList,
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
      userStats: {},
    };
    receiptVoucherList.forEach((data) => {
      receiptVoucherData.stats.recd_amt += data.received_amount;
      const createdBy = data.createdBy;
      if (!receiptVoucherData.userStats[createdBy]) {
        receiptVoucherData.userStats[createdBy] = {
          recd_amt: 0,
        };
      }
      receiptVoucherData.userStats[createdBy].recd_amt += data.received_amount;
    });
    const paymentRefundList = await PaymentRefundModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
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
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $project: {
          date: 1,
          createdAt: 1,
          createdBy: 1,
          payment_mode: 1,
          ipd_no: 1,
          amount: 1,
          patient: {
            uhid: 1,
            adm_no_date: 1,
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            consultant: { name: 1 },
            sponsor: { name: 1 },
          },
        },
      },
    ]);
    console.log();
    const paymentRefundData = {
      data: paymentRefundList,
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
      userStats: {},
    };
    paymentRefundList.forEach((data) => {
      paymentRefundData.stats.recd_amt += data.amount;
      const createdBy = data.createdBy;
      if (!paymentRefundData.userStats[createdBy]) {
        paymentRefundData.userStats[createdBy] = {
          recieved_amt: 0,
        };
      }
      paymentRefundData.userStats[createdBy].recieved_amt += data.amount;
    });

    const indoorServiceList = await IndoorServiceModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
        },
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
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
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "serviceDetails",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "testDetails",
        },
      },
      {
        $addFields: {
          combinedServiceDetails: {
            $concatArrays: [
              {
                $map: {
                  input: "$serviceDetails",
                  as: "service",
                  in: {
                    _id: "$$service._id",
                    service_name: "$$service.service_name",
                  },
                },
              },
              {
                $map: {
                  input: "$testDetails",
                  as: "test",
                  in: {
                    _id: "$$test._id",
                    test_name: "$$test.test_name",
                  },
                },
              },
            ],
          },
        },
      },
      {
        $project: {
          date: 1,
          ipd_no: 1,
          billing_date: 1,
          createdBy: 1,
          createdAt: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          total_recd: 1,
          disc_amt: 1,
          service_items: 1,
          total_amt: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            uhid: 1,
            consultant: { name: 1 },
            sponsor: { name: 1 },
          },
          combinedServiceDetails: 1,
        },
      },
    ]);

    const indoorServiceData = {
      data: indoorServiceList,
      stats: {
        bill_amt: 0,
        disc_amt: 0,
        recd_amt: 0,
        bal_amt: 0,
        recd_amt_cash: 0,
        recd_amt_bank: 0,
        recd_amt_credit: 0,
        recd_amt_both: 0,
      },
      userStats: {}, // To store amounts by user (createdBy)
    };

    // Iterate through each indoor service record to calculate general and user-specific stats
    indoorServiceList.forEach((data) => {
      // Sum up the general values
      indoorServiceData.stats.bal_amt += data.balance_amt;
      indoorServiceData.stats.disc_amt += data.disc_amt;
      indoorServiceData.stats.bill_amt += data.total_amt;
      indoorServiceData.stats.recd_amt += data.total_recd;

      // Categorize recd_amt by payment_mode
      if (data.pay_mode === "CASH") {
        indoorServiceData.stats.recd_amt_cash += data.total_recd;
      } else if (data.pay_mode === "Bank") {
        indoorServiceData.stats.recd_amt_bank += data.total_recd;
      } else if (data.pay_mode === "Credit") {
        indoorServiceData.stats.recd_amt_credit += data.total_amt;
      } else if (data.pay_mode === "Both") {
        indoorServiceData.stats.recd_amt_both += data.total_recd;
      }

      // Aggregate stats for each user based on `createdBy`
      const createdBy = data.createdBy;

      if (!indoorServiceData.userStats[createdBy]) {
        indoorServiceData.userStats[createdBy] = {
          recd_amt_cash: 0,
          recd_amt_credit: 0,
          recd_amt_both: 0,
          recd_amt_bank: 0,
        };
      }

      // Categorize amounts for each user (createdBy)
      if (data.pay_mode === "CASH") {
        indoorServiceData.userStats[createdBy].recd_amt_cash += data.total_recd;
      } else if (data.pay_mode === "Bank") {
        indoorServiceData.userStats[createdBy].recd_amt_bank += data.total_recd;
      } else if (data.pay_mode === "Credit") {
        indoorServiceData.userStats[createdBy].recd_amt_credit +=
          data.total_amt;
      } else if (data.pay_mode === "Both") {
        indoorServiceData.userStats[createdBy].recd_amt_both += data.total_recd;
      }
    });

    res.status(200).json({
      success: true,
      data: {
        opdData,
        opdBillingData,
        receiptVoucherData,
        indoorServiceData,
        paymentRefundData,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Collection Summary Print Details");
  }
};

exports.getIndoorbillmanagementSummaryPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");

    const [data] = await IndoorServiceModel.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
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
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "receiptvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "receiptVouchers",
        },
      },
      {
        $lookup: {
          from: "paymentrefundvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "paymentRefundVouchers",
        },
      },
      {
        $lookup: {
          from: "indoorservices",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorService",
        },
      },
      {
        $lookup: {
          from: "doctors",
          localField: "indoorRegisteration.consultant_detail.doctor",
          foreignField: "_id",
          as: "consultantDetail.doctor",
        },
      },
      {
        $unwind: {
          path: "$consultantDetail.doctor",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "roommasters",
          localField: "indoorRegisteration.consultant_detail.room",
          foreignField: "_id",
          as: "roomDetails",
        },
      },
      { $unwind: { path: "$roomDetails", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "wardmasters",
          localField: "roomDetails.ward",
          foreignField: "_id",
          as: "wardDetails",
        },
      },
      { $unwind: { path: "$wardDetails", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "finalbills",
          let: { ipd_no: "$ipd_no" },
          pipeline: [
            { $match: { $expr: { $eq: ["$ipd_no", "$$ipd_no"] } } },
            { $project: { bill_date: 1, bill_time: 1 } },
          ],
          as: "finalBillMatch",
        },
      },
      {
        $lookup: {
          from: "patientdischarges",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "patientDischarge",
        },
      },
      {
        $unwind: {
          path: "$patientDischarge",
          preserveNullAndEmptyArrays: true,
        },
      },

      {
        $addFields: {
          billLabel: {
            $cond: {
              if: { $gt: [{ $size: "$finalBillMatch" }, 0] },
              then: "Final Bill",
              else: "Provisional Bill",
            },
          },
          finalBillDate: { $arrayElemAt: ["$finalBillMatch.bill_date", 0] },
          finalBillTime: { $arrayElemAt: ["$finalBillMatch.bill_time", 0] },
        },
      },
    ]);
    // Calculate total room charges
    const admissionDate = new Date(data.indoorRegisteration.date);
    console.log("HELLLO ADMISSION DATE", admissionDate);
    const dischargeDate = data.patientDischarge?.date;
    console.log("HELLO DISCHARGE DATE", dischargeDate);
    const today = new Date();
    const timeDiff = today - admissionDate; // Time difference in milliseconds
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)); // Convert milliseconds to days

    // Fetch the room charge
    const roomCharge = data.roomDetails.charge || 0; // Assuming charge is a field in roomDetails

    // Calculate total room charges
    const totalRoomCharges = daysDiff * roomCharge;

    // Prepare the final result

    const servicesFromList = await ListestMastersModel.find({
      _id: { $in: data.service_items.map((item) => item.service) },
    });
    const servicesFromMaster = await ServiceMastersModel.find({
      _id: { $in: data.service_items.map((item) => item.service) },
    });

    const serviceNames = {};
    servicesFromList.forEach((service) => {
      serviceNames[service._id] = service.test_name;
    });
    servicesFromMaster.forEach((service) => {
      serviceNames[service._id] = service.service_name;
    });

    // Add the service_name field to each service item
    const services = data.service_items.map((item) => {
      const serviceName = serviceNames[item.service] || "-";
      return {
        ...item,
        service_name: serviceName,
      };
    });

    const result = {
      receiptNo: data?.bill_no || "-",
      billing_date: data?.date || "-",
      admission_date: data?.indoorRegisteration?.date || "-",
      uhid: data?.patient?.uhid || "-",
      ipd_no: data?.ipd_no || "-",
      dateTime: data?.finalBillDate || data?.date || "-",
      billTime: data?.finalBillTime || data?.time || "-",
      address: data?.patient?.address?.address || "-",
      patientName:
        `${data?.patient?.name_suffix} ${data?.patient?.first_name} ${data?.patient?.last_name}` ||
        "-",
      mobile: data?.patient?.address?.mobile || "-",
      age: `${ageCalculator(data?.patient?.dob) || 0}Y`,
      gender: data?.patient?.gender || "-",
      department: data?.patient?.department?.department || "-",
      doctor: data?.patient?.consultant?.name || "-",
      sponsor: data?.patient?.sponsor?.name || "-",
      services: services, // Updated with service_name
      total_amt: data?.total_amt || "0",
      net_amt: data?.net_amt || "0",
      service_disc: data?.service_disc || "0",
      total_recpt: data?.total_recpt || "0",
      pay_mode: data?.pay_mode || "0",
      disc_amt: data?.disc_amt || "0",
      balance_amt: data?.balance_amt || "0",
      totalRoomCharges, // Add total room charges here
      qty: daysDiff, // Total number of days admitted
      rate: roomCharge, // Room charge rate
      receiptVouchers: data?.receiptVouchers || [],
      paymentRefundVouchers: data?.paymentRefundVouchers || [],
      indoorService: data?.indoorService || [],
      consultantDetail: data?.indoorRegisteration?.consultant_detail || [],
      ward: data?.wardDetails?.name,
      consultant: {
        ...data?.consultantDetail,
        doctor: data?.consultantDetail?.doctor?.name || "-",
      },
      dischargeDate: data?.patientDischarge?.date || "-",
      billLabel: data?.billLabel || "Provisional Bill",
    };
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Indoor Billing Management details");
  }
};

exports.expiredStocksinventoryPdfPrint = async (req, res) => {
  try {
    const expiredStocks = await StockMasterModel.aggregate([
      {
        $unwind: "$productDetails",
      },
      {
        $addFields: {
          "productDetails.total_qty": {
            $subtract: ["$productDetails.inQty", "$productDetails.outQty"],
          },
        },
      },
      {
        $match: {
          "productDetails.exp_date": { $lt: new Date() },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      {
        $unwind: "$productInfo",
      },
      {
        $group: {
          _id: {
            product: "$productDetails.product",
            batch_no: "$productDetails.batch_no",
          },
          product_name: { $first: "$productInfo.main.name" },
          total_qty: { $sum: "$productDetails.total_qty" }, // inQty - outQty
          cnt: { $first: "$productDetails.cnt" },
          hsn_code: { $first: "$productDetails.hsn_code" },
          mrp: { $first: "$productDetails.mrp" },
          conversion: { $first: "$productDetails.conversion" },
          supplier: { $first: "$productDetails.supplier" },
          unit: { $first: "$productDetails.unit" },
          bill_qty: { $first: "$productDetails.bill_qty" },
          packing: { $first: "$productDetails.packing" },
          free_qty: { $first: "$productDetails.free_qty" },
          rate: { $first: "$productDetails.rate" },
          gst: { $first: "$productDetails.gst" },
          dis_amt: { $first: "$productDetails.dis_amt" },
          dis_percent: { $first: "$productDetails.dis_percent" },
          mfg_date: { $first: "$productDetails.mfg_date" },
          exp_date: { $first: "$productDetails.exp_date" },
          createdBy: { $first: "$createdBy" },
          organisation: { $first: "$organisation" },
          CreatedByDevice: { $first: "$CreatedByDevice" },
          createdAt: { $first: "$createdAt" },
        },
      },
      {
        $project: {
          product: "$_id.product",
          product_name: 1,
          batch_no: "$_id.batch_no",
          total_qty: 1,
          cnt: 1,
          hsn_code: 1,
          mrp: 1,
          conversion: 1,
          supplier: 1,
          unit: 1,
          bill_qty: 1,
          packing: 1,
          free_qty: 1,
          rate: 1,
          gst: 1,
          dis_amt: 1,
          dis_percent: 1,
          mfg_date: 1,
          exp_date: 1,
          createdBy: 1,
          organisation: 1,
          CreatedByDevice: 1,
          createdAt: 1,
        },
      },
    ]);

    if (!expiredStocks || expiredStocks.length === 0) {
      return res.status(200).json({ success: true, data: [] });
    }

    res.status(200).json({ success: true, data: expiredStocks });
  } catch (error) {
    console.error("Error fetching expired stocks:", error);
    res.status(500).json({
      message: "Error fetching expired stocks.",
      error: error.message,
    });
  }
};

exports.nearbyexpiringStocksinventoryPdfPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const { days } = filterObj;

    if (!days || isNaN(days) || days <= 0) {
      return res
        .status(400)
        .json({ message: "Please provide a valid number of days." });
    }

    // Calculate date range: today to today + X days
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of day

    const targetDate = new Date();
    targetDate.setDate(today.getDate() + parseInt(days));
    targetDate.setHours(23, 59, 59, 999); // End of target day

    const expiredStocks = await StockMasterModel.aggregate([
      { $unwind: "$productDetails" },
      {
        $addFields: {
          "productDetails.available_qty": {
            $subtract: ["$productDetails.inQty", "$productDetails.outQty"],
          },
        },
      },
      {
        $match: {
          "productDetails.exp_date": {
            $gte: today,
            $lte: targetDate,
          },
          "productDetails.available_qty": { $gt: 0 },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: "$productInfo" },
      {
        $group: {
          _id: {
            product: "$productDetails.product",
            batch_no: "$productDetails.batch_no",
            exp_date: "$productDetails.exp_date",
          },
          product_name: { $first: "$productInfo.main.name" },
          total_qty: { $sum: "$productDetails.available_qty" },
          cnt: { $first: "$productDetails.cnt" },
          hsn_code: { $first: "$productDetails.hsn_code" },
          mrp: { $first: "$productDetails.mrp" },
          conversion: { $first: "$productDetails.conversion" },
          supplier: { $first: "$productDetails.supplier" },
          unit: { $first: "$productDetails.unit" },
          bill_qty: { $first: "$productDetails.bill_qty" },
          packing: { $first: "$productDetails.packing" },
          free_qty: { $first: "$productDetails.free_qty" },
          rate: { $first: "$productDetails.rate" },
          gst: { $first: "$productDetails.gst" },
          dis_amt: { $first: "$productDetails.dis_amt" },
          dis_percent: { $first: "$productDetails.dis_percent" },
          mfg_date: { $first: "$productDetails.mfg_date" },
          createdBy: { $first: "$createdBy" },
          organisation: { $first: "$organisation" },
          CreatedByDevice: { $first: "$CreatedByDevice" },
          createdAt: { $first: "$createdAt" },
        },
      },
      {
        $project: {
          product: "$_id.product",
          batch_no: "$_id.batch_no",
          exp_date: "$_id.exp_date",
          product_name: 1,
          total_qty: 1,
          cnt: 1,
          hsn_code: 1,
          mrp: 1,
          conversion: 1,
          supplier: 1,
          unit: 1,
          bill_qty: 1,
          packing: 1,
          free_qty: 1,
          rate: 1,
          gst: 1,
          dis_amt: 1,
          dis_percent: 1,
          mfg_date: 1,
          createdBy: 1,
          organisation: 1,
          CreatedByDevice: 1,
          createdAt: 1,
        },
      },
    ]);

    if (!expiredStocks || expiredStocks.length === 0) {
      return res.status(200).json({ success: true, data: [] });
    }

    res.status(200).json({ success: true, data: expiredStocks });
  } catch (error) {
    console.error("Error fetching expiring stocks:", error);
    res.status(500).json({
      message: "Error fetching expiring stocks.",
      error: error.message,
    });
  }
};

exports.availbleStocksinventoryPdfPrint = async (req, res) => {
  try {
    const expiredStocks = await StockMasterModel.aggregate([
      {
        $unwind: "$productDetails", // Unwind the productDetails array
      },
      {
        $match: {
          "productDetails.exp_date": { $gte: new Date() }, // Filter expired products
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters", // Join with PharmacyProductMaster collection
          localField: "productDetails.product", // Field in StockMaster that holds the product ID
          foreignField: "_id", // The _id field in PharmacyProductMaster collection
          as: "productInfo", // Alias for the joined data
        },
      },
      {
        $unwind: "$productInfo", // Unwind productInfo to access fields
      },
      {
        $group: {
          _id: {
            product: "$productDetails.product", // Group by product and batch number
            batch_no: "$productDetails.batch_no",
          },
          product_name: { $first: "$productInfo.main.name" },
          total_qty: { $sum: "$productDetails.total_qty" }, // Sum up the quantities for the same product and batch
          cnt: { $first: "$productDetails.cnt" },
          hsn_code: { $first: "$productDetails.hsn_code" },
          mrp: { $first: "$productDetails.mrp" },
          conversion: { $first: "$productDetails.conversion" },
          supplier: { $first: "$productDetails.supplier" },
          unit: { $first: "$productDetails.unit" },
          bill_qty: { $first: "$productDetails.bill_qty" },
          packing: { $first: "$productDetails.packing" },
          free_qty: { $first: "$productDetails.free_qty" },
          rate: { $first: "$productDetails.rate" },
          gst: { $first: "$productDetails.gst" },
          dis_amt: { $first: "$productDetails.dis_amt" },
          dis_percent: { $first: "$productDetails.dis_percent" },
          mfg_date: { $first: "$productDetails.mfg_date" },
          exp_date: { $first: "$productDetails.exp_date" },
          createdBy: { $first: "$createdBy" },
          organisation: { $first: "$organisation" },
          CreatedByDevice: { $first: "$CreatedByDevice" },
          createdAt: { $first: "$createdAt" },
        },
      },
      {
        $project: {
          product: "$_id.product",
          product_name: 1,
          batch_no: "$_id.batch_no",
          total_qty: 1,
          cnt: 1,
          hsn_code: 1,
          mrp: 1,
          conversion: 1,
          supplier: 1,
          unit: 1,
          bill_qty: 1,
          packing: 1,
          free_qty: 1,
          rate: 1,
          gst: 1,
          dis_amt: 1,
          dis_percent: 1,
          mfg_date: 1,
          exp_date: 1,
          createdBy: 1,
          organisation: 1,
          CreatedByDevice: 1,
          createdAt: 1,
        },
      },
    ]);

    // Check if expired stock data is found
    if (!expiredStocks || expiredStocks.length === 0) {
      return res.status(404).json({ message: "No expired stock found." });
    }

    // Send the grouped data as a JSON response
    res.status(200).json({ success: true, data: expiredStocks });
  } catch (error) {
    console.error("Error fetching expired stocks:", error);
    res.status(500).json({
      message: "Error fetching expired stocks.",
      error: error.message,
    });
  }
};

// exports.getProductWiseSaleReportByProduct = async (req, res) => {
//   try {
//       // Extract productId, startDate, and endDate from the query parameters
//       const { productId, startDate, endDate } = req.query;

//       // Validate that productId is provided and valid
//       if (!mongoose.Types.ObjectId.isValid(productId)) {
//           return res.status(400).json({ error: 'Invalid product ID' });
//       }

//       // Fetch the report for the specific product
//       const result = await RetailSalePos.aggregate([
//           {
//               $unwind: "$productDetails" // Flatten the product details array
//           },
//           {
//               $match: {
//                   "productDetails.product": mongoose.Types.ObjectId(productId), // Match the specific product ID
//                   "inv_date": {
//                       $gte: new Date(startDate),  // Filter by start date
//                       $lte: new Date(endDate)     // Filter by end date
//                   },
//                   "status": "active"  // Filter for active records only
//               }
//           },
//           {
//               $group: {
//                   _id: "$productDetails.product", // Group by product
//                   totalQty: { $sum: "$productDetails.bill_qty" }, // Calculate total quantity
//                   totalAmount: { $sum: "$productDetails.amount" }, // Calculate total amount
//                   totalGST: { $sum: "$productDetails.gst" }, // Calculate total GST
//                   totalMRP: { $sum: "$productDetails.mrp" }, // Calculate total MRP
//                   totalBillAmount: { $sum: "$bill_amount" } // Calculate total bill amount
//               }
//           },
//           {
//               $lookup: {
//                   from: "pharmacyproductmasters", // Join with PharmacyProductMaster collection
//                   localField: "_id", // Link the product reference
//                   foreignField: "_id", // Foreign field in the PharmacyProductMaster collection
//                   as: "productInfo" // Add product details in the output
//               }
//           },
//           {
//               $unwind: "$productInfo" // Flatten the product info array
//           },
//           {
//               $project: {
//                   product: "$_id", // Output product id
//                   totalQty: 1,
//                   totalAmount: 1,
//                   totalGST: 1,
//                   totalMRP: 1,
//                   totalBillAmount: 1,
//                   productName: "$productInfo.product_name", // Assuming product_name is a field in PharmacyProductMaster
//                   hsnCode: "$productInfo.hsn_code" // Assuming hsn_code is a field in PharmacyProductMaster
//               }
//           }
//       ]);

//       // Return the result as JSON response
//       return res.json(result);
//   } catch (err) {
//       console.error("Error in fetching product-wise sales report:", err);
//       return res.status(500).json({ error: 'Server error' });
//   }
// };

exports.getProductWiseSaleReport = async (req, res) => {
  try {
    const refId = JSON.parse(req.query.refId);
    const fromDate = new Date(refId.from_date);
    const toDate = new Date(refId.to_date);
    toDate.setHours(23, 59, 59, 999);

    console.log(refId, "REFID IS HERE..");
    const reportType = refId.report_type;

    let productMatchIds = [];
    if (refId.productId) {
      productMatchIds = refId.productId
        .split(",")
        .map((id) => id.trim())
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(id));
    }

    const dateMatch = {
      date: { $gte: fromDate, $lte: toDate },
      status: "active",
    };

    let sales = [];
    let returns = [];
    let indentIssues = [];
    let indentReturn = [];

    // --- SALE DATA ---
    if (reportType === "retail_sale_pos") {
      const saleMatch = {
        ...dateMatch,
        ...(productMatchIds.length > 0 && {
          "productDetails.product": { $in: productMatchIds },
        }),
      };

      sales = await RetailSalePos.aggregate([
        { $unwind: "$productDetails" },
        { $match: saleMatch },
        {
          $lookup: {
            from: "pharmacyproductmasters",
            localField: "productDetails.product",
            foreignField: "_id",
            as: "productInfo",
          },
        },
        { $unwind: "$productInfo" },
        {
          $project: {
            type: { $literal: "Sale" },
            id: "$_id",
            date: 1,
            inv_no: 1,
            productId: "$productDetails.product",
            productName: "$productInfo.main.name",
            qty: "$productDetails.bill_qty",
            mrp: "$productDetails.mrp",
            amount: "$productDetails.amount",
            gstRate: "$productDetails.gst",
            baseAmount: {
              $divide: [
                "$productDetails.amount",
                { $add: [1, { $divide: ["$productDetails.gst", 100] }] },
              ],
            },
            gst_amount: {
              $subtract: [
                "$productDetails.amount",
                {
                  $divide: [
                    "$productDetails.amount",
                    { $add: [1, { $divide: ["$productDetails.gst", 100] }] },
                  ],
                },
              ],
            },
            billAmount: {
              $divide: [
                "$productDetails.amount",
                { $add: [1, { $divide: ["$productDetails.gst", 100] }] },
              ],
            },
            mrp: "$productDetails.mrp",
          },
        },
      ]);
    }

    // --- RETURN DATA ---
    const posReturnDateMatch = {
      return_date: { $gte: fromDate, $lte: toDate },
      status: "active",
    };
    if (reportType === "retail_sale_return") {
      const returnMatch = {
        ...posReturnDateMatch,
        ...(productMatchIds.length > 0 && {
          "productDetails.product": { $in: productMatchIds },
        }),
      };

      returns = await RetailSaleReturn.aggregate([
        { $unwind: "$productDetails" },
        { $match: returnMatch },
        {
          $lookup: {
            from: "pharmacyproductmasters",
            localField: "productDetails.product",
            foreignField: "_id",
            as: "productInfo",
          },
        },
        { $unwind: "$productInfo" },
        {
          $project: {
            type: { $literal: "Return" },
            id: "$_id",
            date: 1,
            ret_no: 1,
            productId: "$productDetails.product",
            productName: "$productInfo.main.name",
            mrp: "$productInfo.mrp",
            qty: "$productDetails.Return_Qty",
            amount: "$productDetails.amount",
            gstRate: {
              $cond: {
                if: {
                  $in: [
                    { $type: "$productDetails.gst" },
                    ["double", "int", "decimal", "long", "string"],
                  ],
                },
                then: { $toDouble: "$productDetails.gst" },
                else: 0,
              },
            },
            baseAmount: {
              $divide: [
                "$productDetails.amount",
                {
                  $add: [
                    1,
                    {
                      $cond: {
                        if: {
                          $in: [
                            { $type: "$productDetails.gst" },
                            ["double", "int", "decimal", "long", "string"],
                          ],
                        },
                        then: {
                          $divide: [{ $toDouble: "$productDetails.gst" }, 100],
                        },
                        else: 0,
                      },
                    },
                  ],
                },
              ],
            },
            gst_amount: {
              $subtract: [
                "$productDetails.amount",
                {
                  $divide: [
                    "$productDetails.amount",
                    {
                      $add: [
                        1,
                        {
                          $cond: {
                            if: {
                              $in: [
                                { $type: "$productDetails.gst" },
                                ["double", "int", "decimal", "long", "string"],
                              ],
                            },
                            then: {
                              $divide: [
                                { $toDouble: "$productDetails.gst" },
                                100,
                              ],
                            },
                            else: 0,
                          },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            billAmount: {
              $divide: [
                "$productDetails.amount",
                {
                  $add: [
                    1,
                    {
                      $cond: {
                        if: {
                          $in: [
                            { $type: "$productDetails.gst" },
                            ["double", "int", "decimal", "long", "string"],
                          ],
                        },
                        then: {
                          $divide: [{ $toDouble: "$productDetails.gst" }, 100],
                        },
                        else: 0,
                      },
                    },
                  ],
                },
              ],
            },
            mrp: "$productDetails.mrp",
          },
        },
      ]);
    }

    // --- INDENT MEDICINE ISSUE DATA ---
    if (reportType === "indent_medicine_issue") {
      const dateMatch = {
        date: { $gte: fromDate, $lte: toDate },
        status: "active",
      };

      const indentMatch = { ...dateMatch };
      if (productMatchIds.length > 0) {
        indentMatch["$or"] = [
          { "productDetails.medicine": { $in: productMatchIds } },
          { "productDetails.product": { $in: productMatchIds } },
        ];
      }

      indentIssues = await IndentMedicineIssue.aggregate([
        { $unwind: "$productDetails" },
        { $match: indentMatch },
        {
          $lookup: {
            from: "pharmacyproductmasters",
            localField: "productDetails.medicine",
            foreignField: "_id",
            as: "productInfo",
          },
        },
        { $unwind: "$productInfo" },
        {
          $project: {
            type: { $literal: "IndentIssue" },
            id: "$_id",
            date: 1,
            issue_no: 1,
            productId: "$productDetails.product",
            productName: "$productInfo.main.name",
            qty: "$productDetails.quantity",
            mrp: "$productDetails.mrp",
            amount: "$productDetails.amount",
            gstRate: "$productDetails.gst",
            mrp: "$productDetails.mrp",
            baseAmount: {
              $divide: [
                "$productDetails.amount",
                { $add: [1, { $divide: ["$productDetails.gst", 100] }] },
              ],
            },
            gst_amount: {
              $subtract: [
                "$productDetails.amount",
                {
                  $divide: [
                    "$productDetails.amount",
                    { $add: [1, { $divide: ["$productDetails.gst", 100] }] },
                  ],
                },
              ],
            },
            billAmount: {
              $divide: [
                "$productDetails.amount",
                { $add: [1, { $divide: ["$productDetails.gst", 100] }] },
              ],
            },
          },
        },
      ]);
    }

    // --- INDENT MEDICINE RETURN DATA ---
    if (reportType === "indent_medicine_return") {
      const indentReturnMatch = { ...dateMatch };

      if (productMatchIds.length > 0) {
        indentReturnMatch["$or"] = [
          { "productDetails.medicine": { $in: productMatchIds } },
          { "productDetails.product": { $in: productMatchIds } },
        ];
      }

      indentReturn = await IndentMedicineReturn.aggregate([
        { $unwind: "$productDetails" },
        { $match: indentReturnMatch },
        {
          $lookup: {
            from: "pharmacyproductmasters",
            localField: "productDetails.medicine",
            foreignField: "_id",
            as: "productInfo",
          },
        },
        { $unwind: "$productInfo" },
        {
          $project: {
            type: { $literal: "IndentIssue" },
            id: "$_id",
            date: 1,
            issue_no: 1,
            productId: "$productDetails.product",
            productName: "$productInfo.main.name",
            qty: "$productDetails.quantity",
            mrp: "$productDetails.mrp",
            amount: "$productDetails.amount",
            gstRate: {
              $cond: {
                if: {
                  $in: [
                    { $type: "$productDetails.gst" },
                    ["double", "int", "decimal", "long", "string"],
                  ],
                },
                then: { $toDouble: "$productDetails.gst" },
                else: 0,
              },
            },
            mrp: "$productDetails.mrp",
            baseAmount: {
              $divide: [
                "$productDetails.amount",
                {
                  $add: [
                    1,
                    {
                      $cond: {
                        if: {
                          $in: [
                            { $type: "$productDetails.gst" },
                            ["double", "int", "decimal", "long", "string"],
                          ],
                        },
                        then: {
                          $divide: [{ $toDouble: "$productDetails.gst" }, 100],
                        },
                        else: 0,
                      },
                    },
                  ],
                },
              ],
            },
            gst_amount: {
              $subtract: [
                "$productDetails.amount",
                {
                  $divide: [
                    "$productDetails.amount",
                    {
                      $add: [
                        1,
                        {
                          $cond: {
                            if: {
                              $in: [
                                { $type: "$productDetails.gst" },
                                ["double", "int", "decimal", "long", "string"],
                              ],
                            },
                            then: {
                              $divide: [
                                { $toDouble: "$productDetails.gst" },
                                100,
                              ],
                            },
                            else: 0,
                          },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            billAmount: {
              $divide: [
                "$productDetails.amount",
                {
                  $add: [
                    1,
                    {
                      $cond: {
                        if: {
                          $in: [
                            { $type: "$productDetails.gst" },
                            ["double", "int", "decimal", "long", "string"],
                          ],
                        },
                        then: {
                          $divide: [{ $toDouble: "$productDetails.gst" }, 100],
                        },
                        else: 0,
                      },
                    },
                  ],
                },
              ],
            },
          },
        },
      ]);
    }

    return res.json({
      success: true,
      data: {
        retailsaleposdata: sales,
        retailsalereturndata: returns,
        indentmedicineissuedata: indentIssues,
        indentMedicineReturnData: indentReturn,
      },
    });
  } catch (err) {
    console.error("Error in fetching product-wise sales report:", err);
    return res.status(500).json({ error: "Server error" });
  }
};

exports.getAllGRNs = async (req, res) => {
  try {
    const refId = JSON.parse(req.query.refId);
    const fromDate = new Date(refId.from_date);
    const toDate = new Date(refId.to_date);
    const productId = refId.productId;
    const supplierId = refId.supplierId;

    toDate.setHours(23, 59, 59, 999);

    // Start building the filter
    let filter = {
      grn_date: {
        $gte: fromDate,
        $lte: toDate,
      },
    };

    // Conditionally add supplier to filter
    if (supplierId) {
      filter.supplier = supplierId;
    }

    // Conditionally add product filter
    if (productId) {
      filter["add_details.product"] = productId;
    }

    // Fetch matching GRNs
    const grnRecords = await GoodReceiptNote.find(filter)
      .populate("supplier", "ledger_name")
      .populate("location", "warehouse_name")
      .populate("add_details.product", "main.name");

    // If productId is provided, filter add_details accordingly
    const filteredGrns = grnRecords.map((grn) => {
      const grnObj = grn.toObject();
      if (productId) {
        grnObj.add_details = grn.add_details.filter(
          (item) => item.product && item.product._id.toString() === productId
        );
      }
      return grnObj;
    });

    res.status(200).json({
      success: true,
      data: filteredGrns,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error fetching GRN records",
    });
  }
};

exports.getAllInvestigationBookings = async (req, res) => {
  try {
    const { fromDate, toDate, doctorId, status, patientName } = req.query;
    let filter = {};

    // Filter by date range (fromDate and toDate)
    if (fromDate && toDate) {
      filter.date = {
        $gte: new Date(fromDate), // Greater than or equal to fromDate
        $lte: new Date(toDate), // Less than or equal to toDate
      };
    }

    // Filter by doctorId if provided
    if (doctorId) {
      filter.doctor = mongoose.Types.ObjectId(doctorId); // Convert doctorId to ObjectId
    }

    // Filter by status if provided (active, inactive, or deleted)
    if (status) {
      filter.status = status;
    }

    // Filter by patient name if provided
    if (patientName) {
      filter.patient_name = new RegExp(patientName, "i"); // Case-insensitive search for patient_name
    }

    // Fetch investigation booking records from the database based on the constructed filter
    const bookingRecords = await InvestigationModel.find(filter)
      .populate("doctor", "name") // Populate doctor name (adjust as per your schema)
      .populate("ref_by", "referral_name") // Populate referring party (ref_by) name (adjust as needed)
      .populate("sponsor", "name") // Populate sponsor name (adjust as needed)
      .populate({
        path: "service_items.service", // Make sure service is populated
        select: "test_name", // Adjust this field to your actual service model's fields
      });
    // Return the fetched records in the response
    res.status(200).json({
      success: true,
      data: bookingRecords, // This will contain the fetched and populated booking records
    });
  } catch (err) {
    // Handle any errors that occur during the process
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error fetching investigation booking records", // Error message in case of failure
    });
  }
};

exports.getRadiologyStatusReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };

    if (filterObj?.from_date) {
      const date = new Date(filterObj.from_date);
      date.setHours(0, 0, 0, 0);
      condition.date = { $gte: date };
    }

    if (filterObj?.to_date) {
      const date = new Date(filterObj.to_date);
      date.setHours(23, 59, 59, 59);
      if (condition.date) {
        condition.date["$lte"] = date;
      } else {
        condition.date = { $lte: date };
      }
    }

    // Check for report type filter (only 'procedure_done' is valid)
    if (filterObj?.report !== "procedure_done") {
      res.status(200).json({ success: true, data: {} });
      return;
    }

    // Fetching the data using aggregation pipeline
    const [data] = await RadiologyStatusReport.aggregate([
      {
        $match: condition,
      },
      {
        $lookup: {
          from: "consultants",
          localField: "consultant", // Consultant field in the main document
          foreignField: "_id",
          as: "consultantDetails",
        },
      },
      {
        $unwind: {
          path: "$consultantDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "services",
          localField: "services.service", // Service field in services array
          foreignField: "_id",
          as: "serviceDetails",
        },
      },
      {
        $unwind: {
          path: "$services",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: "$services.service",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: {
          "services.report_type": "procedure_done", // Filter services by 'procedure_done' report type
        },
      },
      {
        $project: {
          _id: 1,
          doc_no: 1,
          date: 1,
          bill_no: 1,
          uhid: 1,
          ipd_no: 1,
          patient_name: 1,
          serviceBilling: 1,
          consultant: {
            name: "$consultantDetails.name",
            qualification: "$consultantDetails.qualification",
            contact: "$consultantDetails.contact",
            specialty: "$consultantDetails.specialty",
          },
          services: {
            report_type: "$services.report_type",
            service_id: "$services.service",
            quantity: "$services.quantity",
            rate: "$services.rate",
            amount: "$services.amount",
            disc_amt: "$services.disc_amt",
            createdBy: "$services.createdBy",
            organisation: "$services.organisation",
            createdByDevice: "$services.CreatedByDevice",
            createdAt: "$services.createdAt",
          },
        },
      },
    ]);

    console.log("Aggregated Data:", JSON.stringify(data, null, 2));

    const result = data
      ? {
        ...data,
      }
      : {};

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log("Error:", err);
    res.status(400).send("Failed to get Result Entry Print details");
  }
};

exports.getIpdRequisitionProgressReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");
    const patientData = await IpdRequisition.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "opdrequisitions",
          localField: "uhid",
          foreignField: "uhid",
          as: "allRecords",
        },
      },
    ]);

    if (!patientData.length) {
      return res.status(404).json({ success: false, message: "No data found" });
    }

    const mergedData = patientData[0].allRecords.reduce(
      (acc, record) => {
        acc.complaints = [
          ...acc.complaints,
          ...(record.complaints || []).map((complaint) => ({
            ...complaint,
            createdAt: record.createdAt,
          })),
        ];

        acc.diagnos = [
          ...acc.diagnos,
          ...(record.diagnos || []).map((diagnosis) => ({
            ...diagnosis,
            createdAt: record.createdAt,
          })),
        ];
        acc.service_items = [
          ...acc.service_items,
          ...(record.service_items || []).map((service) => ({
            ...service,
            createdAt: record.createdAt,
          })),
        ];
        acc.medicine = [
          ...acc.medicine,
          ...(record.medicine || []).map((medicine) => ({
            ...medicine,
            createdAt: record.createdAt,
          })),
        ];
        acc.vitals.bp_sys.push(record.vital?.bp_sys || "-");
        acc.vitals.diastol.push(record.vital?.diastol || "-");
        acc.vitals.abdomen.push(record.vital?.abdomen || "-");
        acc.vitals.pulse.push(record.vital?.pulse || "-");
        acc.vitals.dm.push(record.vital?.dm || "-");
        acc.vitals.asthma.push(record.vital?.asthma || "-");
        acc.vitals.ihd.push(record.vital?.ihd || "-");
        acc.vitals.con_level.push(record.vital?.con_level || "-");
        acc.vitals.temp.push(record.vital?.temp || "-");
        acc.vitals.weight.push(record.vital?.weight || "-");
        acc.vitals.resp_rate.push(record.vital?.resp_rate || "-");
        acc.vitals.chest.push(record.vital?.chest || "-");
        acc.vitals.cvs.push(record.vital?.cvs || "-");
        acc.vitals.dre.push(record.vital?.dre || "-");
        acc.vitals.cns.push(record.vital?.cns || "-");
        acc.vitals.any_other.push(record.vital?.any_other || "-");
        acc.vitals.allergies.push(record.vital?.allergies || "-");
        acc.vitals.height.push(record.vital?.height || "-");
        acc.vitals.blood_group.push(record.vital?.blood_group || "-");
        acc.vitals.pallor.push(record.vital?.pallor || "-");
        acc.vitals.icterus.push(record.vital?.icterus || "-");
        acc.vitals.clubbing.push(record.vital?.clubbing || "-");
        acc.vitals.cyanos.push(record.vital?.cyanos || "-");
        acc.vitals.jvp.push(record.vital?.jvp || "-");
        acc.vitals.lymphade.push(record.vital?.lymphade || "-");
        acc.vitals.hydration.push(record.vital?.hydration || "-");
        acc.follow_up_date = record.follow_up_date || acc.follow_up_date;
        acc.follow_up_days = record.follow_up_days || acc.follow_up_days;
        acc.advice = record.advice || acc.advice;
        acc.remarks = record.remarks || acc.remarks;
        return acc;
      },
      {
        uhid: patientData[0].uhid || "-",
        dateTime: patientData[0].createdAt || "-",
        address: patientData[0]?.patient?.address?.address || "-",
        patientName:
          `${patientData[0]?.patient?.name_suffix || ""} ${patientData[0]?.patient?.first_name || ""
            } ${patientData[0]?.patient?.last_name || ""}`.trim() || "-",
        mobile: patientData[0]?.patient?.address?.mobile || "-",
        age: `${ageCalculator(patientData[0]?.patient?.dob) || 0}Y`,
        gender: patientData[0]?.patient?.gender || "-",
        department: patientData[0]?.patient?.department?.department || "-",
        doctor: patientData[0]?.patient?.consultant?.name || "-",
        sponsor: patientData[0]?.patient?.sponsor?.name || "-",
        vitals: {
          bp_sys: [],
          diastol: [],
          abdomen: [],
          pulse: [],
          dm: [],
          asthma: [],
          ihd: [],
          con_level: [],
          temp: [],
          weight: [],
          resp_rate: [],
          chest: [],
          cvs: [],
          dre: [],
          cns: [],
          any_other: [],
          allergies: [],
          height: [],
          blood_group: [],
          pallor: [],
          icterus: [],
          clubbing: [],
          cyanos: [],
          jvp: [],
          lymphade: [],
          hydration: [],
        },
        complaints: [],
        diagnos: [],
        service_items: [],
        medicine: [],
        follow_up_date: "-",
        follow_up_days: "-",
        advice: "-",
        remarks: "-",
      }
    );
    console.log("HELLO RESULT", mergedData);
    res.status(200).json({ success: true, data: mergedData });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get PD Requisition Print details");
  }
};

exports.getIpdRequisitionPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");

    const [data] = await IpdRequisition.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_servicemasters",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_listestmasters",
        },
      },
      {
        $addFields: {
          service_items: {
            $map: {
              input: "$service_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    service_name: {
                      $cond: {
                        if: {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$service_from_servicemasters",
                                  as: "service",
                                  cond: {
                                    $eq: ["$$service._id", "$$item.service"],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        then: {
                          $arrayElemAt: [
                            "$service_from_servicemasters.service_name",
                            {
                              $indexOfArray: [
                                "$service_from_servicemasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                        else: {
                          $arrayElemAt: [
                            "$service_from_listestmasters.test_name",
                            {
                              $indexOfArray: [
                                "$service_from_listestmasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                      },
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $unset: ["service_from_servicemasters", "service_from_listestmasters"],
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "medicine.medicine_name",
          foreignField: "_id",
          as: "medicine_info",
        },
      },
      {
        $addFields: {
          medicine: {
            $map: {
              input: "$medicine",
              as: "med",
              in: {
                $mergeObjects: [
                  "$$med",
                  {
                    medicine_name: {
                      $arrayElemAt: [
                        "$medicine_info.main.name",
                        {
                          $indexOfArray: [
                            "$medicine_info._id",
                            "$$med.medicine_name",
                          ],
                        },
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      { $unset: ["medicine_info"] },
    ]);
    const result = {
      uhid: data?.uhid || "-",
      dateTime: data?.createdAt || "-",
      address: data?.patient?.address?.address || "-",
      patientName:
        `${data?.patient?.name_suffix || ""} ${data?.patient?.first_name || ""
          } ${data?.patient?.last_name || ""}`.trim() || "-",
      mobile: data?.patient?.address?.mobile || "-",
      age: `${ageCalculator(data?.patient?.dob) || 0}Y`,
      gender: data?.patient?.gender || "-",
      department: data?.patient?.department?.department || "-",
      doctor: data?.patient?.consultant?.name || "-",
      sponsor: data?.patient?.sponsor?.name || "-",
      vital: {
        bp_sys: data.vital.bp_sys || "-",
        diastol: data.vital.diastol || "-",
        abdomen: data.vital.abdomen || "-",
        pulse: data.vital.pulse || "-",
        dm: data.vital.dm || "-",
        asthma: data.vital.asthma || "-",
        ihd: data.vital.ihd || "-",
        con_level: data.vital.con_level || "-",
        temp: data.vital.temp || "-",
        weight: data.vital.weight || "-",
        resp_rate: data.vital.resp_rate || "-",
        chest: data.vital.chest || "-",
        cvs: data.vital.cvs || "-",
        dre: data.vital.dre || "-",
        cns: data.vital.cns || "-",
        any_other: data.vital.any_other || "-",
        allergies: data.vital.allergies || "-",
        height: data.vital.height || "-",
        blood_group: data.vital.blood_group || "-",
        pallor: data.vital.pallor || "-",
        icterus: data.vital.icterus || "-",
        clubbing: data.vital.clubbing || "-",
        cyanos: data.vital.cyanos || "-",
        jvp: data.vital.jvp || "-",
        lymphade: data.vital.lymphade || "-",
        hydration: data.vital.hydration || "-",
      },
      complaints:
        data?.complaints?.map((c) => ({
          complaint: c.complaints || "-",
          duration: c.duration || "-",
        })) || [],
      diagnoses: data?.diagnos?.map((s) => ({
        add_diagnos: s.add_diagnos,
      })),
      service_items:
        data?.service_items?.map((s) => ({
          type: s.type || "-",
          doctor: s.doctor || "-",
          service: s.service || "-",
          service_name: s.service_name || "-",
          quantity: s.quantity || "-",
          rate: s.rate || "-",
          amount: s.amount || "-",
          net_amt: s.net_amt || "-",
        })) || [],
      medicines:
        data?.medicine?.map((m) => ({
          name: m.medicine_name || "-",
          dose: m.dose || "-",
          frequency: m.frequency || "-",
          morning: m.morning === "true",
          noon: m.noon === "true",
          evening: m.evening === "true",
          night: m.night === "true",
          days: m.days || "-",
          unit: m.unit || "-",
        })) || [],
      follow_up_date: data?.follow_up_date || "-",
      follow_up_days: data?.follow_up_days || "-",
      advice: data?.advice || "-",
      remarks: data?.remarks || "-",
    };
    console.log("HELLO RESULT", result);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get IPD Requisition Print details");
  }
};

exports.getIndoorCollectionReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    let filterObj;
    try {
      filterObj = JSON.parse(refId);
    } catch (e) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid refId format" });
    }
    const condition = { status: "active" };
    if (filterObj.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      condition.date = { $gte: fromDate };
    }
    if (filterObj.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      condition.date = condition.date || {};
      condition.date.$lte = toDate;
    }
    const indoorServiceList = await IndoorServiceModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
        },
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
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
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "serviceDetails",
        },
      },
      // Lookup for test details from listestmasters
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "testDetails",
        },
      },
      // Combine both serviceDetails and testDetails arrays into one array
      {
        $addFields: {
          combinedServiceDetails: {
            $concatArrays: [
              {
                $map: {
                  input: "$serviceDetails",
                  as: "service",
                  in: {
                    _id: "$$service._id",
                    service_name: "$$service.service_name", // Modify to include only necessary fields
                  },
                },
              },
              {
                $map: {
                  input: "$testDetails",
                  as: "test",
                  in: {
                    _id: "$$test._id",
                    test_name: "$$test.test_name", // Modify to include only necessary fields
                  },
                },
              },
            ],
          },
        },
      },
      {
        $project: {
          date: 1,
          billing_date: 1,
          createdBy: 1,
          createdAt: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          total_recd: 1,
          disc_amt: 1,
          service_items: 1,
          total_amt: 1,
          ipd_no: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            uhid: 1,
            consultant: { name: 1 },
            sponsor: { name: 1 },
          },
          combinedServiceDetails: 1,
        },
      },
    ]);

    const indoorServiceData = {
      data: indoorServiceList,
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };

    indoorServiceList.forEach((data) => {
      indoorServiceData.stats.bal_amt += data.balance_amt;
      indoorServiceData.stats.disc_amt += data.disc_amt;
      indoorServiceData.stats.bill_amt += data.total_amt;
      indoorServiceData.stats.recd_amt += data.total_recd;
    });

    res.status(200).json({ success: true, data: { indoorServiceData } });
  } catch (err) {
    console.error(err);
    res
      .status(400)
      .send("Failed to get Indoor Collection Report Print Details");
  }
};

exports.getIpdAdmissionRegisterPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    let filterObj;
    try {
      filterObj = JSON.parse(refId);
    } catch (e) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid refId format" });
    }

    const condition = { status: "active" };
    // Add date filters if available
    if (filterObj.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      condition.date = { $gte: fromDate };
    }
    if (filterObj.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      condition.date = condition.date || {};
      condition.date.$lte = toDate;
    }
    const data = await IndoorRegisterationModel.aggregate([
      { $match: condition },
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
          from: "doctors",
          localField: "consultant_detail.doctor",
          foreignField: "_id",
          as: "consultant_detail.doctor",
        },
      },
      { $unwind: "$consultant_detail.doctor" },
      {
        $lookup: {
          from: "departments",
          localField: "consultant_detail.department",
          foreignField: "_id",
          as: "consultant_detail.department",
        },
      },
      { $unwind: "$consultant_detail.department" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "consultant_detail.referred_by",
          foreignField: "_id",
          as: "consultant_detail.referred_by",
        },
      },
      { $unwind: "$consultant_detail.referred_by" },
      {
        $lookup: {
          from: "roommasters",
          localField: "consultant_detail.room",
          foreignField: "_id",
          as: "consultant_detail.room",
        },
      },
      { $unwind: "$consultant_detail.room" },
      {
        $lookup: {
          from: "wardmasters",
          localField: "consultant_detail.room.ward",
          foreignField: "_id",
          as: "consultant_detail.room.ward",
        },
      },
      { $unwind: "$consultant_detail.room.ward" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "relationmasters",
          localField: "patient.guardian_type",
          foreignField: "_id",
          as: "patient.guardian_type",
        },
      },
      {
        $project: {
          uhid: 1,
          createdAt: 1,
          date: 1,
          time: 1,
          ipd_no: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            sponsor: { name: 1 },
            address: { address: 1, mobile: 1 },
            dob: 1,
            gender: 1,
            guardian_name: 1,
            guardian_type: 1,
          },
          adm_type: 1,
          consultant_detail: {
            bed_no: 1,
            doctor: { name: 1 },
            referred_by: { referral_name: 1 },
            department: { department: 1 },
            room: {
              room_no: 1,
              ward: {
                name: 1,
              },
            },
          },
        },
      },
    ]);
    const result = data ? data : {};
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.error(err);
    res
      .status(400)
      .send("Failed to get Ipd Admission Register Report Print Details");
  }
};

exports.getIpdPatientDischargePrint = async (req, res) => {
  try {
    const { refId } = req.query;
    let filterObj;
    try {
      filterObj = JSON.parse(refId);
    } catch (e) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid refId format" });
    }

    // --- Build condition on patientdischarges ---
    const condition = {};

    // Date filter
    if (filterObj.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      condition.date = { $gte: fromDate };
    }
    if (filterObj.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      condition.date = condition.date || {};
      condition.date.$lte = toDate;
    }

    const data = await PatientDischargeModel.aggregate([
      { $match: condition },

      // Join Indoor Registration
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "ipd"
        }
      },
      { $unwind: { path: "$ipd", preserveNullAndEmptyArrays: true } },

      // Patient
      {
        $lookup: {
          from: "patientregisterations",
          localField: "ipd.op_no",
          foreignField: "op_no",
          as: "patient"
        }
      },
      { $unwind: { path: "$patient", preserveNullAndEmptyArrays: true } },

      // Doctor
      {
        $lookup: {
          from: "doctors",
          localField: "ipd.consultant_detail.doctor",
          foreignField: "_id",
          as: "doctor"
        }
      },
      { $unwind: { path: "$doctor", preserveNullAndEmptyArrays: true } },

      // Department
      {
        $lookup: {
          from: "departments",
          localField: "ipd.consultant_detail.department",
          foreignField: "_id",
          as: "department"
        }
      },
      { $unwind: { path: "$department", preserveNullAndEmptyArrays: true } },

      // Room + Ward
      {
        $lookup: {
          from: "roommasters",
          localField: "ipd.consultant_detail.room",
          foreignField: "_id",
          as: "room"
        }
      },
      { $unwind: { path: "$room", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "wardmasters",
          localField: "room.ward",
          foreignField: "_id",
          as: "ward"
        }
      },
      { $unwind: { path: "$ward", preserveNullAndEmptyArrays: true } },

      // Sponsor
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "sponsor"
        }
      },
      { $unwind: { path: "$sponsor", preserveNullAndEmptyArrays: true } },

      // Guardian relation
      {
        $lookup: {
          from: "relationmasters",
          localField: "patient.guardian_type",
          foreignField: "_id",
          as: "guardian_type"
        }
      },
      { $unwind: { path: "$guardian_type", preserveNullAndEmptyArrays: true } },

      // Final projection
      {
        $project: {
          uhid: "$patient.uhid",
          ipd_no: "$ipd.ipd_no",
          admission_date: "$ipd.date",
          admission_time: "$ipd.time",
          discharge_date: "$date",
          discharge_time: "$time",
          discharge_mode: 1,
          health_condition: 1,
          remarks: 1,
          patient: {
            name_suffix: "$patient.name_suffix",
            first_name: "$patient.first_name",
            last_name: "$patient.last_name",
            dob: "$patient.dob",
            gender: "$patient.gender",
            guardian_name: "$patient.guardian_name",
            guardian_type: "$guardian_type.name",
            sponsor: "$sponsor.name",
            address: "$patient.address.address",
            mobile: "$patient.address.mobile"
          },
          consultant_detail: {
            doctor: "$doctor.name",
            department: "$department.department",
            bed_no: "$ipd.consultant_detail.bed_no",
            room_no: "$room.room_no",
            ward: "$ward.name"
          }
        }
      }
    ]);

    res.status(200).json({ success: true, data: data || [] });
  } catch (err) {
    console.error("Error in getIpdPatientDischargePrint:", err);
    res.status(400).send("Failed to get Discharge Report Print Details");
  }
};

exports.getRoomStatusReportPrint = async (req, res) => {
  try {
    const data = await RoomMaster.aggregate([
      {
        $lookup: {
          from: "nursingstationmasters",
          localField: "nurse_station",
          foreignField: "_id",
          as: "nursingstation",
        },
      },
      {
        $unwind: {
          path: "$nursingstation",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "wardmasters",
          localField: "ward",
          foreignField: "_id",
          as: "wards",
        },
      },
      {
        $unwind: {
          path: "$wards",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "departmentunitmasters",
          localField: "department_unit",
          foreignField: "_id",
          as: "departmentunit",
        },
      },
      {
        $unwind: {
          path: "$departmentunit",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "floormasters",
          localField: "floor",
          foreignField: "_id",
          as: "floor",
        },
      },
      {
        $unwind: {
          path: "$floor",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "_id",
          foreignField: "consultant_detail.room",
          as: "patientInfo",
        },
      },
      {
        $unwind: {
          path: "$patientInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "patientInfo.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      {
        $unwind: {
          path: "$patient",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "doctors",
          localField: "patientInfo.consultant_detail.doctor",
          foreignField: "_id",
          as: "doctorDetail"
        },

      }, {
        $unwind: {
          path: "$doctorDetail",
          preserveNullAndEmptyArrays: true,
        },

      }
    ]);

    res.status(200).json({
      success: true,
      data: data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Room Status Report");
  }
};

exports.getPurchaseOrderPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");

    const [data] = await PurchaseOrder.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $addFields: {
          add_details: {
            $cond: {
              if: { $isArray: "$add_details" },
              then: "$add_details",
              else: [],
            },
          },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "add_details.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      {
        $unwind: {
          path: "$productInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "accountledgers",
          localField: "supplier",
          foreignField: "_id",
          as: "supplierInfo",
        },
      },
      {
        $unwind: {
          path: "$supplierInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "location",
          foreignField: "_id",
          as: "locationInfo",
        },
      },
      {
        $unwind: {
          path: "$locationInfo",
          preserveNullAndEmptyArrays: true,
        },
      },

      {
        $addFields: {
          productDetails: {
            $map: {
              input: "$add_details",
              as: "product",
              in: {
                product: "$$product.product",
                productName: "$productInfo.main.name",

                order_qty: "$$product.order_qty",
                free_qty: "$$product.free_qty",
                total_qty: "$$product.total_qty",
                rate: "$$product.rate",
                amount: "$$product.amount",
                disc_percent: "$$product.disc_percent",
                dis_amt: "$$product.dis_amt",
                taxable: "$$product.taxable",
                hsn_code: "$$product.hsn_code",
                mrp: "$productInfo.mrp",
                gst: "$$product.gst",
                sgst: "$$product.sgst",
                cgst: "$$product.cgst",
                igst: "$$product.igst",
                net_amt: "$$product.net_amt",
                packing: "$$product.packing",
                batch_no: "$$product.batch_no",
                exp_date: "$$product.exp_date",
                mfg_date: "$$product.mfg_date",
                tax_percentage: "$productInfo.tax_percentage",
                code_alias: "$productInfo.code_alias",
              },
            },
          },
        },
      },
    ]);

    if (!data) {
      return res
        .status(404)
        .json({ success: false, message: "Purchase order not found" });
    }

    const result = {
      orderNo: data?.order_no || "-",
      refNo: data?.ref_no || "-",
      amdNo: data?.amd_no || "-",
      date: data?.date || "-",
      type: data?.type || "-",
      supplier: data?.supplier || "-",
      location: data?.location || "-",
      delDate: data?.del_date || "-",
      delMode: data?.del_mode || "-",
      carrier: data?.carrier || "-",
      currency: data?.currency || "-",
      exRate: data?.ex_rate || 0,
      productType: data?.product_type || "-",
      totalQty: data?.total_qty || 0,
      totalAmt: data?.total_amt || 0,
      roundOff: data?.round_off || 0,
      netAmt: data?.net_amt || 0,
      remarks: data?.remarks || "-",
      supplier: data?.supplierInfo,
      location: data?.locationInfo,
      productDetails: data?.productDetails || [],
    };

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to get Purchase Order Print");
  }
};

exports.getIndentMedicineIssuePrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");

    const [data] = await IndentMedicineIssue.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "pharmacyproductmasters", // Lookup to get product details
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productDetailsWithProductInfo", // To avoid name conflict
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters", // Lookup to get medicine details
          localField: "productDetails.medicine",
          foreignField: "_id",
          as: "productDetailsWithMedicineInfo", // To avoid name conflict
        },
      },
    ]);

    // Prepare the result with all necessary fields
    const result = {
      indent_no: data?.indent_no || "-",
      indent_date: data?.date ? new Date(data.date).toLocaleDateString() : "-", // Format the date if available
      uhid: data?.uhid || "-",
      patient:
        `${data?.patient?.first_name || ""} ${data?.patient?.last_name || ""
          }`.trim() || "-", // Full name of the patient
      doctor: data?.patient?.consultant?.name || "-",
      organisation_name: data?.organisation || "-", // Organisation name
      status: data?.status || "-",
      issue_no: data?.issue_no || "-",
      ipd_no: data?.ipd_no || "-",
      remarks: data?.remarks || "-",
      indent_by: data?.indent_by || "-",
      ref_no: data?.ref_no || "-",
      total_amt: data?.total_amt || "-",
      balance: data?.balance || "-",
      recpt_1: data?.recpt_1 || "-",
      recpt_2: data?.recpt_2 || "-",

      // Mapping product details
      productDetails:
        data?.productDetails?.map((productDetail, index) => {
          const productInfo = data.productDetailsWithProductInfo[index] || {}; // Get the corresponding product info
          const medicineInfo = data.productDetailsWithMedicineInfo[index] || {}; // Get the corresponding medicine info
          return {
            medicine: medicineInfo?.name || "-", // Assuming 'name' is the field for medicine name in pharmacyproductmasters
            product: productInfo?.main?.name || "-", // Assuming 'name' is the field for product name in pharmacyproductmasters
            quantity: productDetail?.quantity || 0,
            rate: productDetail?.rate || 0,
            amount: productDetail?.amount || 0,
            exp_date: productDetail?.exp_date
              ? new Date(productDetail.exp_date).toLocaleDateString()
              : "-", // Format the expiry date
            batch_no: productDetail?.batch_no || "-",
          };
        }) || [],
    };

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Indent Medicine Issue Print details");
  }
};

exports.getAllOpdRequisition = async (req, res) => {
  const opdRequisitions = await opdRequisition.aggregate([
    {
      $lookup: {
        from: "patientregisterations",
        localField: "uhid",
        foreignField: "uhid",
        as: "patientData",
      },
    },
    { $unwind: "$patientData" },

    {
      $lookup: {
        from: "doctors",
        localField: "patientData.consultant",
        foreignField: "_id",
        as: "doctorData",
      },
    },
    { $unwind: "$doctorData" },

    {
      $project: {
        uhid: 1,
        patientSuffix: "$patientData.name_suffix",
        Dev_FirstName: "$patientData.first_name",
        patientGen: "$patientData.gender",
        p_MobileNo: "$patientData.address.mobile",
        doctorname: "$doctorData.name",
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: opdRequisitions,
    message: "Successfully Get Data!",
  });
};

exports.getAllDietManagement = async (req, res) => {
  const { refId } = req.query;
  const { from_date, to_date, uhid } = JSON.parse(refId);
  const fromDate = new Date(from_date);
  const toDate = new Date(to_date);
  const dietManagements = await DietManagement.aggregate([
    {
      $match: {
        ...(uhid !== "all" && { uhid }),
        ...(fromDate &&
          toDate && {
          date: {
            // or use the field that stores the date in your collection
            $gte: fromDate,
            $lte: toDate,
          },
        }),
      },
    },
    {
      $lookup: {
        from: "patientregisterations",
        localField: "uhid",
        foreignField: "uhid",
        as: "patientData",
      },
    },
    {
      $unwind: "$patientData",
    },
    {
      $lookup: {
        from: "doctors",
        localField: "patientData.consultant",
        foreignField: "_id",
        as: "doctorsData",
      },
    },
    {
      $unwind: "$doctorsData",
    },
    {
      $lookup: {
        from: "sponsors",
        localField: "patientData.sponsor",
        foreignField: "_id",
        as: "sponsorData",
      },
    },
    {
      $unwind: "$sponsorData",
    },
    {
      $lookup: {
        from: "indoorregisterations",
        localField: "patientData.uhid",
        foreignField: "uhid",
        as: "indoorregisterationData",
      },
    },
    {
      $unwind: "$indoorregisterationData",
    },
    {
      $lookup: {
        from: "roommasters",
        localField: "indoorregisterationData.consultant_detail.room",
        foreignField: "_id",
        as: "roommasterData",
      },
    },
    {
      $unwind: "$roommasterData",
    },
    {
      $lookup: {
        from: "wardmasters",
        localField: "roommasterData.ward",
        foreignField: "_id",
        as: "wardmasterData",
      },
    },
    {
      $unwind: "$wardmasterData",
    },
    {
      $lookup: {
        from: "nursingstationmasters",
        localField: "roommasterData.nurse_station",
        foreignField: "_id",
        as: "nursemasterData",
      },
    },
    {
      $unwind: "$nursemasterData",
    },
  ]);

  res.status(200).json({
    success: true,
    data: dietManagements,
    message: "Successfully Get Data!",
  });
};

exports.getAllOtScheduleRegister = async (req, res) => {
  const { refId } = req.query;
  const { from_date, to_date, uhid } = JSON.parse(refId);
  const fromDate = new Date(from_date);
  const toDate = new Date(to_date);
  // console.log("data ", fromDate, toDate, uhid)
  const otSchedule = await OTScheduleModel.aggregate([
    {
      $match: {
        ...(uhid !== "all" && { optheatre: new mongoose.Types.ObjectId(uhid) }),
        ...(fromDate &&
          toDate && {
          date: {
            // or use the field that stores the date in your collection
            $gte: fromDate,
            $lte: toDate,
          },
        }),
      },
    },
    {
      $lookup: {
        from: "patientregisterations",
        localField: "uhid",
        foreignField: "uhid",
        as: "patientData",
      },
    },
    { $unwind: "$patientData" },
    {
      $lookup: {
        from: "operationtheatres",
        localField: "optheatre",
        foreignField: "_id",
        as: "otTheatreData",
      },
    },
    { $unwind: "$otTheatreData" },
    {
      $lookup: {
        from: "servicemasters",
        localField: "surgery_items.surgery",
        foreignField: "_id",
        as: "serviceMasterData",
      },
    },
    { $unwind: "$serviceMasterData" },

    // { operationtheatres
    //   $project: {
    //     uhid: 1,
    //     patientSuffix: "$patientData.name_suffix",
    //     Dev_FirstName: "$patientData.first_name",
    //   },
    // },
  ]);

  res.status(200).json({
    success: true,
    data: otSchedule,
    message: "Successfully Get Data!",
  });
};

exports.getAllOtEntryRegister = async (req, res) => {
  const { refId } = req.query;
  const { from_date, to_date, uhid } = JSON.parse(refId);
  const fromDate = new Date(from_date);
  const toDate = new Date(to_date);
  // console.log("data ", fromDate, toDate, uhid )
  const otEntryRegister = await OtEntryModel.aggregate([
    {
      $match: {
        ...(uhid !== "all" && { optheatre: new mongoose.Types.ObjectId(uhid) }),
        ...(fromDate &&
          toDate && {
          date: {
            // or use the field that stores the date in your collection
            $gte: fromDate,
            $lte: toDate,
          },
        }),
      },
    },
    {
      $lookup: {
        from: "otschedules",
        localField: "uhid",
        foreignField: "uhid",
        as: "otScheduleData",
      },
    },
    { $unwind: "$otScheduleData" },
    {
      $lookup: {
        from: "patientregisterations",
        localField: "uhid",
        foreignField: "uhid",
        as: "patientData",
      },
    },
    { $unwind: "$patientData" },
    {
      $lookup: {
        from: "servicemasters",
        localField: "surgery_items.surgery",
        foreignField: "_id",
        as: "serviceMasterData",
      },
    },
    { $unwind: "$serviceMasterData" },
    {
      $lookup: {
        from: "operationtheatres",
        localField: "optheatre",
        foreignField: "_id",
        as: "otTheatreData",
      },
    },
    // { $unwind: "$otTheatreData" },

    // {
    //   $project: {
    //     uhid: 1,
    //     patientSuffix: "$patientData.name_suffix",
    //     Dev_FirstName: "$patientData.first_name",
    //   },
    // },
  ]);

  res.status(200).json({
    success: true,
    data: otEntryRegister,
    message: "Successfully Get Data!",
  });
};

exports.getAllBloodRequestStatus = async (req, res) => {
  const { refId } = req.query;
  const { from_date, to_date, uhid } = JSON.parse(refId);
  const fromDate = new Date(from_date);
  const toDate = new Date(to_date);
  // console.log("data ", fromDate, toDate, uhid )
  const bloodRequestStatus = await BloodRequestModel.aggregate([
    {
      $match: {
        ...(uhid !== "all" && { optheatre: uhid }),
        ...(fromDate &&
          toDate && {
          date: {
            // or use the field that stores the date in your collection
            $gte: fromDate,
            $lte: toDate,
          },
        }),
      },
    },
    {
      $lookup: {
        from: "patientregisterations",
        localField: "uhid",
        foreignField: "uhid",
        as: "patientData",
      },
    },
    { $unwind: "$patientData" },

    // {
    //   $project: {
    //     uhid: 1,
    //     patientSuffix: "$patientData.name_suffix",
    //     Dev_FirstName: "$patientData.first_name",
    //   },
    // },
  ]);

  res.status(200).json({
    success: true,
    data: bloodRequestStatus,
    message: "Successfully Get Data!",
  });
};

exports.getAllBloodDonorMaster = async (req, res) => {
  const { refId } = req.query;
  const { from_date, to_date, _id } = JSON.parse(refId);
  const fromDate = new Date(from_date);
  const toDate = new Date(to_date);
  // console.log("data ", fromDate, toDate, uhid )
  const bloodDonorMaster = await DonorMasterModel.aggregate([
    {
      $match: {
        ...(_id !== "all" && { blood_type: new mongoose.Types.ObjectId(_id) }),
        ...(fromDate &&
          toDate && {
          date: {
            // or use the field that stores the date in your collection
            $gte: fromDate,
            $lte: toDate,
          },
        }),
      },
    },
    {
      $lookup: {
        from: "bloodbankgroups",
        localField: "blood_type",
        foreignField: "_id",
        as: "bloodgroupData",
      },
    },
    { $unwind: "$bloodgroupData" },

    // {
    //   $project: {
    //     uhid: 1,
    //     patientSuffix: "$patientData.name_suffix",
    //     Dev_FirstName: "$patientData.first_name",
    //   },
    // },
  ]);

  res.status(200).json({
    success: true,
    data: bloodDonorMaster,
    message: "Successfully Get Data!",
  });
};

exports.getAllIntakeBlood = async (req, res) => {
  const { refId } = req.query;
  const { from_date, to_date, _id } = JSON.parse(refId);
  const fromDate = new Date(from_date);
  const toDate = new Date(to_date);
  // console.log("data ", fromDate, toDate, uhid )
  const intakeBlood = await BloodIntakeModel.aggregate([
    {
      $match: {
        ...(_id !== "all" && { blood_group: _id }),
        ...(fromDate &&
          toDate && {
          createdAt: {
            // or use the field that stores the date in your collection
            $gte: fromDate,
            $lte: toDate,
          },
        }),
      },
    },
    {
      $lookup: {
        from: "components",
        localField: "blood_items.component",
        foreignField: "_id",
        as: "componentData",
      },
    },
    { $unwind: "$componentData" },
    {
      $lookup: {
        from: "bloodbankgroups",
        localField: "blood_items.blood_group",
        foreignField: "_id",
        as: "bloodGroupData",
      },
    },
    { $unwind: "$bloodGroupData" },
    {
      $lookup: {
        from: "donormasters",
        localField: "donor",
        foreignField: "_id",
        as: "donorMasterData",
      },
    },
    { $unwind: "$donorMasterData" },

    // {
    //   $project: {
    //     uhid: 1,
    //     patientSuffix: "$patientData.name_suffix",
    //     Dev_FirstName: "$patientData.first_name",
    //   },
    // },
  ]);

  res.status(200).json({
    success: true,
    data: intakeBlood,
    message: "Successfully Get Data!",
  });
};

// exports.getAllOpdRequisition = async (req, res) => {
//   try {
//     const opdRequisitions = await opdRequisition.aggregate([
//       {
//         $lookup: {
//           from: "patientRegistrations", // Verify spelling
//           localField: "uhid",
//           foreignField: "uhid",
//           as: "patientData",
//         },
//       },
//       { $unwind: { path: "$patientData", preserveNullAndEmptyArrays: true } },
//       {
//         $project: {
//           patientData: 1,
//           uhid: 1, // Include fields from opdRequisition if needed
//         },
//       },
//     ]);

//     res.status(200).json({
//       success: true,
//       data: opdRequisitions,
//       message: "Data retrieved successfully.",
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "An error occurred while fetching data.",
//       error: error.message,
//     });
//   }
// };

exports.getDoctorLedgerReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };
    const consultantId = filterObj?.doctor;
    if (filterObj?.from_date) {
      const date = new Date(filterObj.from_date);
      date.setHours(0, 0, 0, 0);
      condition.date = { $gte: date };
    }
    if (filterObj?.to_date) {
      const date = new Date(filterObj.to_date);
      date.setHours(23, 59, 59, 59);
      if (condition.date) {
        condition.date["$lte"] = date;
      } else {
        condition.date = { $lte: date };
      }
    }
    const patientRegisterationData = await PatientRegisterationModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant",
          foreignField: "_id",
          as: "consultant",
        },
      },
      { $unwind: "$consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsor",
        },
      },
      { $unwind: "$sponsor" },
      {
        $project: {
          date: 1,
          createdAt: 1,
          address: 1,
          createdBy: 1,
          op_no: 1,
          first_name: 1,
          last_name: 1,
          name_suffix: 1,
          uhid: 1,
          adm_no_date: 1,
          payment_mode: 1,
          chq_card_no: 1,
          consultant: { name: 1, _id: 1 },
          sponsor: { name: 1 },
          reg: 1,
          disc: 1,
          recd: 1,
          bal: 1,
        },
      },
    ]);

    // Filter opdData based on consultant ID from refId
    const opdData = {
      data: patientRegisterationData.filter(
        (item) => item.consultant._id.toString() === consultantId
      ),
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };

    opdData.data.forEach(({ reg, disc, recd, bal }) => {
      opdData.stats.bill_amt += reg;
      opdData.stats.bal_amt += bal;
      opdData.stats.disc_amt += disc;
      opdData.stats.recd_amt += recd;
    });

    // Fetch opd billing data
    const opdBilling = await OpdBillingModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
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
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_details",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "listestmaster_details",
        },
      },
      {
        $unwind: "$service_items", // Unwind service items to create a separate entry for each service item
      },
      {
        $addFields: {
          serviceDetail: {
            $let: {
              vars: {
                serviceDetail: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$service_details",
                        as: "service",
                        cond: {
                          $eq: ["$$service._id", "$service_items.service"],
                        },
                      },
                    },
                    0,
                  ],
                },
                listestmasterDetail: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$listestmaster_details",
                        as: "list",
                        cond: { $eq: ["$$list._id", "$service_items.service"] },
                      },
                    },
                    0,
                  ],
                },
              },
              in: {
                $cond: {
                  if: { $ifNull: ["$$serviceDetail.service_name", false] },
                  then: {
                    service_name: "$$serviceDetail.service_name",
                    type: "$$serviceDetail.type",
                    _id: "$$serviceDetail._id",
                  },
                  else: {
                    service_name: "$$listestmasterDetail.test_name",
                    type: "$$listestmasterDetail.type",
                    _id: "$$listestmasterDetail._id",
                  },
                },
              },
            },
          },
        },
      },
      {
        $project: {
          date: 1,
          createdAt: 1,
          createdBy: 1,
          uhid: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          total_recd: 1,
          disc_amt: 1,
          total_amt: 1,
          service_items: 1,
          patient: {
            name_suffix: 1,
            first_name: 1,
            adm_no_date: 1,
            last_name: 1,
            address: 1,
            consultant: {
              name: 1,
              _id: 1,
            },
            sponsor: { name: 1 },
          },
          serviceDetail: 1,
        },
      },
    ]);

    // Filter opdBillingData based on consultant ID from refId
    const opdBillingData = {
      data: opdBilling.filter(
        (item) => item.patient.consultant._id.toString() === consultantId
      ),
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };

    // Iterate over the filtered data to calculate statistics
    opdBilling.forEach((data) => {
      opdBillingData.stats.bal_amt += data.balance_amt;
      opdBillingData.stats.disc_amt += data.disc_amt;
      opdBillingData.stats.bill_amt += data.total_amt;
      opdBillingData.stats.recd_amt += data.total_recd;
    });

    // Fetch IPD Billing Data
    const ipdBilling = await IndoorService.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
        },
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "ipdpatient",
        },
      },
      { $unwind: "$ipdpatient" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "ipdpatient.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_details",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "listestmaster_details",
        },
      },
      {
        $unwind: "$service_items", // Unwind service items to create a separate entry for each service item
      },
      {
        $addFields: {
          serviceDetail: {
            $let: {
              vars: {
                serviceDetail: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$service_details",
                        as: "service",
                        cond: {
                          $eq: ["$$service._id", "$service_items.service"],
                        },
                      },
                    },
                    0,
                  ],
                },
                listestmasterDetail: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$listestmaster_details",
                        as: "list",
                        cond: { $eq: ["$$list._id", "$service_items.service"] },
                      },
                    },
                    0,
                  ],
                },
              },
              in: {
                $cond: {
                  if: { $ifNull: ["$$serviceDetail.service_name", false] },
                  then: {
                    service_name: "$$serviceDetail.service_name",
                    type: "$$serviceDetail.type",
                    _id: "$$serviceDetail._id",
                  },
                  else: {
                    service_name: "$$listestmasterDetail.test_name",
                    type: "$$listestmasterDetail.type",
                    _id: "$$listestmasterDetail._id",
                  },
                },
              },
            },
          },
        },
      },
      {
        $project: {
          ipd_no: 1,
          date: 1,
          createdAt: 1,
          createdBy: 1,
          uhid: 1,
          pay_mode: 1,
          cheque_no: 1,
          balance_amt: 1,
          total_recd: 1,
          disc_amt: 1,
          total_amt: 1,
          service_items: 1,
          patient: {
            uhid: 1,
            name_suffix: 1,
            address: 1,
            first_name: 1,
            adm_no_date: 1,
            last_name: 1,
            consultant: {
              name: 1,
              _id: 1,
            },
            sponsor: { name: 1 },
          },
          serviceDetail: 1, // Using the new serviceDetail field for individual services
        },
      },
    ]);

    // Filter IPD Billing Data based on consultant ID from refId
    const ipdBillingData = {
      data: ipdBilling.filter(
        (item) => item.patient.consultant._id.toString() === consultantId
      ),
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };

    ipdBilling.forEach((data) => {
      ipdBillingData.stats.bal_amt += data.balance_amt;
      ipdBillingData.stats.disc_amt += data.disc_amt;
      ipdBillingData.stats.bill_amt += data.total_amt;
      ipdBillingData.stats.recd_amt += data.total_recd;
    });

    res.status(200).json({
      success: true,
      data: { opdData, opdBillingData, ipdBillingData },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Doctor Ledger Report Print Details");
  }
};

exports.getDoctorLedgerSummaryReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };
    const consultantId = filterObj?.doctor;
    if (filterObj?.from_date) {
      const date = new Date(filterObj.from_date);
      date.setHours(0, 0, 0, 0);
      condition.date = { $gte: date };
    }
    if (filterObj?.to_date) {
      const date = new Date(filterObj.to_date);
      date.setHours(23, 59, 59, 59);
      if (condition.date) {
        condition.date["$lte"] = date;
      } else {
        condition.date = { $lte: date };
      }
    }
    const patientRegisterationData = await PatientRegisterationModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant",
          foreignField: "_id",
          as: "consultant",
        },
      },
      { $unwind: "$consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsor",
        },
      },
      { $unwind: "$sponsor" },
      {
        $project: {
          date: 1,
          createdAt: 1,
          address: 1,
          createdBy: 1,
          op_no: 1,
          first_name: 1,
          last_name: 1,
          name_suffix: 1,
          uhid: 1,
          adm_no_date: 1,
          payment_mode: 1,
          chq_card_no: 1,
          consultant: { name: 1, _id: 1 },
          sponsor: { name: 1 },
          reg: 1,
          disc: 1,
          recd: 1,
          bal: 1,
        },
      },
      { $sort: { date: 1 } },
    ]);
    const opdData = {
      data: patientRegisterationData.filter(
        (item) => item.consultant._id.toString() === consultantId
      ),
      stats: {
        bill_amt: 0,
        disc_amt: 0,
        recd_amt: 0,
        bal_amt: 0,
        total_reg_amount: 0,
      },
    };
    const groupedData = opdData.data.reduce((acc, item) => {
      const dateKey = item.date.toISOString().split("T")[0];
      if (!acc[dateKey]) {
        acc[dateKey] = {
          quantity: 0,
          total_reg_amount: 0,
          consultant_name: item.consultant.name,
        };
      }
      acc[dateKey].quantity += 1;
      acc[dateKey].total_reg_amount += item.reg;
      opdData.stats.bill_amt += item.reg;
      opdData.stats.bal_amt += item.bal;
      opdData.stats.disc_amt += item.disc;
      opdData.stats.recd_amt += item.recd;
      return acc;
    }, {});
    opdData.groupedData = groupedData;
    opdData;
    // Fetch opd billing data
    const opdBilling = await OpdBillingModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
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
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_details",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "listestmaster_details",
        },
      },
      {
        $unwind: "$service_items",
      },
      {
        $addFields: {
          serviceDetail: {
            $let: {
              vars: {
                serviceDetail: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$service_details",
                        as: "service",
                        cond: {
                          $eq: ["$$service._id", "$service_items.service"],
                        },
                      },
                    },
                    0,
                  ],
                },
                listestmasterDetail: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$listestmaster_details",
                        as: "list",
                        cond: { $eq: ["$$list._id", "$service_items.service"] },
                      },
                    },
                    0,
                  ],
                },
              },
              in: {
                $cond: {
                  if: { $ifNull: ["$$serviceDetail.service_name", false] },
                  then: {
                    service_name: "$$serviceDetail.service_name",
                    type: "$$serviceDetail.type",
                    _id: "$$serviceDetail._id",
                  },
                  else: {
                    service_name: "$$listestmasterDetail.test_name",
                    type: "$$listestmasterDetail.type",
                    _id: "$$listestmasterDetail._id",
                  },
                },
              },
            },
          },
        },
      },
      {
        $group: {
          _id: {
            date: "$date",
            service_name: "$serviceDetail.service_name",
            doctor_id: "$patient.consultant._id",
          },
          total_recd: { $sum: "$total_recd" },
          total_amt: { $sum: "$total_amt" },
          service_count: { $sum: 1 },
        },
      },
      {
        $addFields: {
          date: "$_id.date",
          service_name: "$_id.service_name",
          doctor_id: "$_id.doctor_id",
          service_count: "$service_count",
        },
      },
      {
        $project: {
          _id: 0,
          date: 1,
          service_name: 1,
          doctor_id: 1,
          service_count: 1,
          total_recd: 1,
          total_amt: 1,
        },
      },
      {
        $sort: { date: 1 },
      },
    ]);
    const opdBillingData = {
      data: opdBilling.filter(
        (item) => item.doctor_id.toString() === consultantId
      ),
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };

    opdBillingData.data.forEach((data) => {
      opdBillingData.stats.bal_amt += data.total_amt - data.total_recd;
      opdBillingData.stats.recd_amt += data.total_recd;
      opdBillingData.stats.bill_amt += data.total_amt;
      opdBillingData.stats.disc_amt += 0;
    });
    opdBillingData;
    const ipdBilling = await IndoorService.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
        },
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "ipdpatient",
        },
      },
      { $unwind: "$ipdpatient" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "ipdpatient.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "doctors",
          localField: "ipdpatient.consultant_detail.doctor",
          foreignField: "_id",
          as: "ipdpatient.consultant",
        },
      },
      { $unwind: "$ipdpatient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_details",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "listestmaster_details",
        },
      },
      {
        $unwind: "$service_items",
      },
      {
        $addFields: {
          serviceDetail: {
            $let: {
              vars: {
                serviceDetail: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$service_details",
                        as: "service",
                        cond: {
                          $eq: ["$$service._id", "$service_items.service"],
                        },
                      },
                    },
                    0,
                  ],
                },
                listestmasterDetail: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$listestmaster_details",
                        as: "list",
                        cond: { $eq: ["$$list._id", "$service_items.service"] },
                      },
                    },
                    0,
                  ],
                },
              },
              in: {
                $cond: {
                  if: { $ifNull: ["$$serviceDetail.service_name", false] },
                  then: {
                    service_name: "$$serviceDetail.service_name",
                    type: "$$serviceDetail.type",
                    _id: "$$serviceDetail._id",
                  },
                  else: {
                    service_name: "$$listestmasterDetail.test_name",
                    type: "$$listestmasterDetail.type",
                    _id: "$$listestmasterDetail._id",
                  },
                },
              },
            },
          },
        },
      },
      {
        $group: {
          _id: {
            date: "$date",
            service_name: "$serviceDetail.service_name",
            doctor_id: "$ipdpatient.consultant._id",
          },
          total_recd: { $sum: "$total_recd" },
          total_amt: { $sum: "$total_amt" },
          service_count: { $sum: 1 },
        },
      },
      {
        $addFields: {
          date: "$_id.date",
          service_name: "$_id.service_name",
          doctor_id: "$_id.doctor_id",
          service_count: "$service_count",
        },
      },
      {
        $project: {
          _id: 0,
          date: 1,
          service_name: 1,
          doctor_id: 1,
          service_count: 1,
          total_recd: 1,
          total_amt: 1,
        },
      },
      {
        $sort: { date: 1 },
      },
    ]);
    const ipdBillingData = {
      data: ipdBilling.filter(
        (item) => item.doctor_id.toString() === consultantId
      ),
      stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
    };
    ipdBillingData.data.forEach((data) => {
      ipdBillingData.stats.bal_amt += data.total_amt - data.total_recd;
      ipdBillingData.stats.recd_amt += data.total_recd;
      ipdBillingData.stats.bill_amt += data.total_amt;
      ipdBillingData.stats.disc_amt += 0;
    });

    ipdBillingData;

    res.status(200).json({
      success: true,
      data: { groupedData, opdBillingData, ipdBillingData },
    });
  } catch (err) {
    console.log(err);
    res
      .status(400)
      .send("Failed to get Doctor Ledger Summary Report Print Details");
  }
};

exports.getInvestigationBookingPrint = async (req, res) => {
  try {
    const { refId } = req.query;

    // Enhanced safety checks
    if (!refId || refId === 'undefined' || refId === 'null') {
      return res.status(400).json({
        success: false,
        message: "Reference ID is required"
      });
    }

    if (!ObjectId.isValid(refId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Reference ID format"
      });
    }

    // Aggregate query to get billing data with enhanced safety
    const aggregationResult = await InvestigationModel.aggregate([
      {
        $match: {
          _id: new ObjectId(refId),
          status: "active"
        }
      },
      {
        $lookup: {
          from: "doctors",
          localField: "doctor",
          foreignField: "_id",
          as: "doctor",
        },
      },
      {
        $unwind: {
          path: "$doctor",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsor",
        },
      },
      {
        $unwind: {
          path: "$sponsor",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $lookup: {
          from: "referralmasters",
          localField: "ref_by",
          foreignField: "_id",
          as: "ref_by",
        },
      },
      {
        $unwind: {
          path: "$ref_by",
          preserveNullAndEmptyArrays: true
        }
      },
      { $limit: 1 } // Ensure only one document
    ]);

    // Check if data exists
    if (!aggregationResult || aggregationResult.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Investigation booking not found or inactive"
      });
    }

    const data = aggregationResult[0];

    // Enhanced service items processing with safety checks
    let services = [];
    if (data?.service_items && Array.isArray(data.service_items) && data.service_items.length > 0) {
      try {
        // Extract valid service IDs
        const serviceIds = data.service_items
          .map(item => item?.service)
          .filter(serviceId => serviceId && ObjectId.isValid(serviceId))
          .map(id => new ObjectId(id));

        // Fetch service names only if we have valid IDs
        if (serviceIds.length > 0) {
          const servicesFromList = await LisTestItemMasterModel.find({
            _id: { $in: serviceIds }
          }).select('test_name').lean();

          // Create a map for quick lookup
          const serviceNames = new Map();
          servicesFromList.forEach((service) => {
            if (service && service._id) {
              serviceNames.set(service._id.toString(), service.test_name || "-");
            }
          });

          // Map service items with enhanced safety
          services = data.service_items.map((item) => {
            const serviceId = item?.service?.toString();
            const serviceName = serviceId ? serviceNames.get(serviceId) : "-";

            return {
              service: item?.service || null,
              quantity: item?.quantity || 0,
              rate: item?.rate || 0,
              amount: item?.amount || 0,
              disc_amt: item?.disc_amt || 0,
              gst_amt: item?.gst_amt || 0,
              net_amt: item?.net_amt || 0,
              sample_collected: item?.sample_collected || false,
              service_name: serviceName,
              // Preserve any other existing properties
              ...(item || {})
            };
          });
        } else {
          // If no valid service IDs, use original items with default service_name
          services = data.service_items.map(item => ({
            ...item,
            service_name: "-"
          }));
        }
      } catch (serviceError) {
        console.error('Error processing service items:', serviceError);
        // Fallback: use original service items with default service_name
        services = (data.service_items || []).map(item => ({
          ...item,
          service_name: "-"
        }));
      }
    }

    // Enhanced data extraction with fallbacks
    const result = {
      receiptNo: data?.bill_no?.toString() || "-",
      billing_date: data?.date ? new Date(data.date).toISOString().split('T')[0] : "-",
      billing_time: data?.time?.toString() || "-",
      uhid: data?.uhid?.toString() || "-",
      dateTime: data?.createdAt ? new Date(data.createdAt).toISOString() : "-",
      address: data?.address?.toString() || "-",
      patientName: `${data?.patient_name || ""}`.trim() || "-",
      mobile: data?.mobile?.toString() || "-",
      age: `${data?.age || 0}Y`,
      guardian: data?.guardian_name?.toString() || "-",
      gender: data?.gender?.toString() || "-",
      ref_by: data?.ref_by?.referral_name?.toString() || "-",
      department: data?.department?.department?.toString() || data?.doctor?.department?.toString() || "-",
      doctor: data?.doctor?.name?.toString() || "-",
      sponsor: data?.sponsor?.name?.toString() || "-",
      services: services,
      total_amt: Number(data?.total_amt) || 0,
      net_amt: Number(data?.net_amt) || 0,
      service_disc: data?.service_disc?.toString() || "0",
      total_recpt: Number(data?.total_recpt) || 0,
      pay_mode: data?.pay_mode?.toString() || "0",
      disc_amt: Number(data?.disc_amt) || 0,
      balance_amt: Number(data?.balance_amt) || 0,
      rec_amt_1: Number(data?.rec_amt_1) || 0,
      rec_amt_2: Number(data?.rec_amt_2) || 0,
    };

    // Final validation of result structure
    if (!result.receiptNo || result.receiptNo === "-") {
      console.warn('Investigation booking found but missing critical data');
    }

    res.status(200).json({
      success: true,
      data: result
    });

  } catch (err) {
    console.error('Error in getInvestigationBookingPrint:', err);

    // Provide more specific error messages
    let errorMessage = "Failed to get Investigation Booking Print details";
    if (err.name === 'CastError') {
      errorMessage = "Invalid data format in database";
    } else if (err.name === 'MongoNetworkError') {
      errorMessage = "Database connection error";
    }

    res.status(400).json({
      success: false,
      message: errorMessage,
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

exports.getSponsorWiseIpdReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);

    // ---- Date filter preprocessing ----
    const dateFilter = {};
    if (filterObj.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      dateFilter.$gte = fromDate;
    }
    if (filterObj.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      dateFilter.$lte = toDate;
    }

    const sponsorMatch =
      filterObj.sponsor && filterObj.sponsor !== "all"
        ? new ObjectId(filterObj.sponsor)
        : null;

    const Report = await IndoorRegisterationModel.aggregate([
      {
        $match: {
          ...(Object.keys(dateFilter).length ? { date: dateFilter } : {})
        }
      },
      {
        $lookup: {
          from: "patientregisterations",
          let: { opNo: "$op_no" },
          pipeline: [
            { $match: { $expr: { $eq: ["$op_no", "$$opNo"] } } },
            ...(sponsorMatch ? [{ $match: { sponsor: sponsorMatch } }] : [])
          ],
          as: "patientRegs"
        }
      },
      { $unwind: { path: "$patientRegs", preserveNullAndEmptyArrays: false } },
      {
        $lookup: {
          from: "sponsors",
          localField: "patientRegs.sponsor",
          foreignField: "_id",
          as: "sponsor"
        }
      },
      { $unwind: "$sponsor" },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant_detail.doctor",
          foreignField: "_id",
          as: "doctor"
        }
      },
      { $unwind: { path: "$doctor", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "admissiontypes",
          localField: "adm_type",
          foreignField: "_id",
          as: "admissiontype"
        }
      },
      { $unwind: { path: "$admissiontype", preserveNullAndEmptyArrays: true } },
      // ✅ Fetch ALL discharge records (removed $limit: 1)
      {
        $lookup: {
          from: "patientdischarges",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "patientDischartDetails"
        }
      },
      {
        $unwind: {
          path: "$patientDischartDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      // No unwind here → keep as array of discharges
      {
        $project: {
          _id: 0,
          ipd_no: 1,
          date: 1,
          time: 1,
          care_taker: 1,
          total: 1,

          patients: {
            uhid: "$patientRegs.uhid",
            name_suffix: "$patientRegs.name_suffix",
            first_name: "$patientRegs.first_name",
            last_name: "$patientRegs.last_name",
            dob: "$patientRegs.dob",
            gender: "$patientRegs.gender",
            address: "$patientRegs.address"
          },

          sponsor: {
            _id: "$sponsor._id",
            name: "$sponsor.name"
          },

          doctor: {
            _id: "$doctor._id",
            name: "$doctor.name"
          },

          admission_type: "$admissiontype.admission_type",

          patientDischartDetails: {
            date: "$patientDischartDetails.date",
            time: "$patientDischartDetails.time",
            mode: "$patientDischartDetails.discharge_mode",
            health_condition: "$patientDischartDetails.health_condition"
          }
        }
      }
    ]);

    res.status(200).json({ success: true, data: Report });
  } catch (err) {
    console.error("Error generating sponsor-wise IPD report:", err);
    res.status(400).send("Failed to get Sponsor Wise IPD Report Print Details");
  }
};

exports.getRedioServiceAcknowledgementPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    console.log(refId, "REFID");
    // console.log("Console Backend Data --- ", refId);
    if (!refId) throw new Error("REF ID not found");

    // Aggregate query to get data
    const [data] = await RadiologyServiceAcknowledgementModel.aggregate([
      { $match: { _id: new ObjectId(refId) } },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant",
          foreignField: "_id",
          as: "consultant",
        },
      },
      { $unwind: "$consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "patient.ref_by",
          foreignField: "_id",
          as: "patient.ref_by",
        },
      },
      { $unwind: "$patient.ref_by" },
    ]);

    // Fetch the list of service names from listestmasters and servicemasters
    const servicesFromList = await ListestMastersModel.find({
      _id: { $in: data.services.map((item) => item.service) },
    });
    const servicesFromMaster = await ServiceMastersModel.find({
      _id: { $in: data.services.map((item) => item.service) },
    });

    // Create a map for quick lookup
    const serviceNames = {};
    servicesFromList.forEach((service) => {
      serviceNames[service._id] = service.test_name; // For listestmasters
    });
    servicesFromMaster.forEach((service) => {
      serviceNames[service._id] = service.service_name; // For servicemasters
    });

    // Add the service_name field to each service item
    const services = data.services.map((item) => {
      const serviceName = serviceNames[item.service] || "-";
      return {
        ...item,
        service_name: serviceName,
      };
    });

    // Prepare the final result
    const result = {
      receiptNo: data?.bill_no || "-",
      billing_date: data?.date || "-",
      billing_time: data?.time || "-",
      uhid: data?.uhid || "-",
      dateTime: data?.createdAt || "-",
      address: data?.patient?.address?.address || "-",
      patientName:
        `${data?.patient?.name_suffix} ${data?.patient?.first_name} ${data?.patient?.last_name}` ||
        "-",
      mobile: data?.patient?.address?.mobile || "-",
      age: `${ageCalculator(data?.patient?.dob) || 0}Y`,
      guardian: data?.patient?.guardian_name || "-",
      gender: data?.patient?.gender || "-",
      ref_by: data?.patient?.ref_by.referral_name || "-",
      department: data?.patient?.department?.department || "-",
      doctor: data?.consultant?.name || "-",
      sponsor: data?.patient?.sponsor?.name || "-",
      services: services, // Updated with service_name
      total_amt: data?.total_amt || "0",
      net_amt: data?.net_amt || "0",
      service_disc: data?.service_disc || "0",
      total_recpt: data?.total_recpt || "0",
      pay_mode: data?.pay_mode || "0",
      disc_amt: data?.disc_amt || "0",
      balance_amt: data?.balance_amt || "0",
      rec_amt_1: data?.rec_amt_1 || 0,
      rec_amt_2: data?.rec_amt_2 || 0,
    };

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get OPD Billing Print details");
  }
};

exports.getInvCollectionSummaryPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    let filterObj = {};

    // Validate refId JSON format
    try {
      filterObj = JSON.parse(refId);
    } catch (e) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid refId format" });
    }

    const condition = { status: "active" };

    if (filterObj?.from_date) {
      const date = getMidnightInIST(filterObj.from_date);
      condition.date = { $gte: new Date(date) };
    }

    if (filterObj?.to_date) {
      const date = getEndnightInIST(filterObj.to_date);
      condition.date = condition.date
        ? { ...condition.date, $lte: new Date(date) }
        : { $lte: new Date(date) };
    }

    if (filterObj.report !== "bill_wise_collection") {
      return res.status(200).json({ success: true, data: {} });
    }

    const retailSalePosList = await RetailSalePosModel.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $add: ["$recpt_1", "$recpt_2"] }, // Correct addition
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productDetails",
        },
      },
      {
        $addFields: {
          combinedServiceDetails: {
            $map: {
              input: "$productDetails",
              as: "product",
              in: {
                _id: "$$product._id",
                service_name: "$$product.main.name",
              },
            },
          },
        },
      },
      {
        $project: {
          date: 1,
          ipd_no: 1,
          uhid: 1,
          patient_name: 1,
          remarks: 1,
          total_recpt: 1,
          createdBy: 1,
          createdAt: 1,
          pay_mode: 1,
          sale_mode: 1,
          inv_no: 1,
          balance: 1,
          total_recd: 1,
          disc_amt: 1,
          productDetails: 1,
          total_amt: 1,
          recpt_1: 1,
          recpt_2: 1,
          combinedServiceDetails: 1,
        },
      },
    ]);

    // Initialize stats
    const retailSalePosData = {
      data: retailSalePosList,
      stats: {
        total_recpt: 0,
      },
    };

    // Calculate stats
    retailSalePosList.forEach((data) => {
      const totalAmt = data.total_recpt || 0;
      retailSalePosData.stats.total_recpt += totalAmt;
    });

    const retailSaleReturnList = await RetailSaleReturn.aggregate([
      { $match: condition },
      {
        $addFields: {
          total_recd: { $add: ["$recpt_1", "$recpt_2"] }, // Correct addition
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productDetails",
        },
      },
      {
        $lookup: {
          from: "retailsalepos",
          localField: "retail_no",
          foreignField: "inv_no",
          as: "retailsalepos",
        },
      },
      { $unwind: "$retailsalepos" },
      {
        $addFields: {
          combinedServiceDetails: {
            $map: {
              input: "$productDetails",
              as: "product",
              in: {
                _id: "$$product._id",
                service_name: "$$product.main.name",
              },
            },
          },
        },
      },
      {
        $project: {
          date: 1,
          ipd_no: 1,
          uhid: 1,
          ret_no: 1,
          patient_name: 1,
          remarks: 1,
          item_total_amt: 1,
          createdBy: 1,
          createdAt: 1,
          pay_mode: 1,
          sale_mode: 1,
          inv_no: 1,
          balance: 1,
          total_recd: 1,
          disc_amt: 1,
          productDetails: 1,
          total_amt: 1,
          recpt_1: 1,
          recpt_2: 1,
          combinedServiceDetails: 1,
          retailsalepos: {
            patient_name: 1,
            uhid: 1,
            ipd_no: 1,
          },
        },
      },
    ]);

    // Initialize stats
    const retailSaleReturnData = {
      data: retailSaleReturnList,
      stats: { item_total_amt: 0 },
    };

    // Calculate stats
    retailSaleReturnList.forEach((data) => {
      const totalAmt = data.item_total_amt || 0;
      retailSaleReturnData.stats.item_total_amt += totalAmt;
    });

    return res.status(200).json({
      success: true,
      data: {
        retailSalePosData,
        retailSaleReturnData,
      },
    });
  } catch (err) {
    console.error("Error in getInvCollectionSummaryPrint:", err);
    return res
      .status(400)
      .send("Failed to get Collection Summary Print Details");
  }
};

exports.getAllPurchaseRequisition = async (req, res) => {
  try {
    const refId = JSON.parse(req.query.refId);
    if (!refId || !refId.from_date || !refId.to_date) {
      return res.status(400).json({
        success: false,
        message: "Invalid date range parameters provided.",
      });
    }
    const fromDate = new Date(refId.from_date);
    const toDate = new Date(refId.to_date);
    toDate.setHours(23, 59, 59, 999);
    let filter = {
      date: {
        $gte: fromDate,
        $lte: toDate,
      },
    };
    const grnRecords = await PurchaseRequisition.find(filter)
      .populate("supplier", "ledger_name")
      .populate("location", "warehouse_name")
      .populate("add_details.product", "main.name");
    if (grnRecords.length === 0) {
      return res.status(404).json({
        data: [],
        success: true,
        message:
          "No purchase requisition records found within the given date range.",
      });
    }
    const filteredGrns = grnRecords.map((grn) => grn.toObject());
    res.status(200).json({
      success: true,
      data: filteredGrns,
    });
  } catch (err) {
    console.error("Error fetching PurchaseRequisition:", err);
    res.status(500).json({
      success: false,
      message: "An error occurred while fetching Purchase Requisitions.",
    });
  }
};

exports.getAllPurchaseReturn = async (req, res) => {
  try {
    const refId = JSON.parse(req.query.refId);
    if (!refId || !refId.from_date || !refId.to_date) {
      return res.status(400).json({
        success: false,
        message: "Invalid date range parameters provided.",
      });
    }
    const fromDate = new Date(refId.from_date);
    const toDate = new Date(refId.to_date);
    toDate.setHours(23, 59, 59, 999);
    let filter = {
      ret_date: {
        $gte: fromDate,
        $lte: toDate,
      },
    };
    const grnRecords = await PurchaseReturn.find(filter)
      .populate("supplier", "ledger_name")
      .populate("location", "warehouse_name")
      .populate("add_details.product", "main.name");
    if (grnRecords.length === 0) {
      return res.status(404).json({
        data: [],
        success: true,
        message:
          "No purchase return records found within the given date range.",
      });
    }
    const filteredGrns = grnRecords.map((grn) => grn.toObject());
    res.status(200).json({
      success: true,
      data: filteredGrns,
    });
  } catch (err) {
    console.error("Error fetching Purchase Return:", err);
    res.status(500).json({
      success: false,
      message: "An error occurred while fetching Purchase Return",
    });
  }
};

exports.zeroStockProductPdfPrint = async (req, res) => {
  try {
    const zeroStockProducts = await StockMasterModel.aggregate([
      { $unwind: "$productDetails" },
      {
        $group: {
          _id: {
            product: "$productDetails.product",
            batch_no: "$productDetails.batch_no",
            exp_date: "$productDetails.exp_date",
          },
          inQty: {
            $sum: {
              $toDouble: { $ifNull: ["$productDetails.inQty", 0] },
            },
          },
          outQty: {
            $sum: {
              $toDouble: { $ifNull: ["$productDetails.outQty", 0] },
            },
          },
          cnt: { $first: "$productDetails.cnt" },
          hsn_code: { $first: "$productDetails.hsn_code" },
          mrp: { $first: "$productDetails.mrp" },
          conversion: { $first: "$productDetails.conversion" },
          supplier: { $first: "$productDetails.supplier" },
          unit: { $first: "$productDetails.unit" },
          bill_qty: { $first: "$productDetails.bill_qty" },
          packing: { $first: "$productDetails.packing" },
          free_qty: { $first: "$productDetails.free_qty" },
          rate: { $first: "$productDetails.rate" },
          gst: { $first: "$productDetails.gst" },
          dis_amt: { $first: "$productDetails.dis_amt" },
          dis_percent: { $first: "$productDetails.dis_percent" },
          mfg_date: { $first: "$productDetails.mfg_date" },
          createdBy: { $first: "$createdBy" },
          organisation: { $first: "$organisation" },
          CreatedByDevice: { $first: "$CreatedByDevice" },
          createdAt: { $first: "$createdAt" },
        },
      },
      {
        $addFields: {
          total_qty: { $subtract: ["$inQty", "$outQty"] },
        },
      },
      {
        $match: {
          total_qty: { $eq: 0 },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "_id.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: "$productInfo" },
      {
        $project: {
          product: "$_id.product",
          batch_no: "$_id.batch_no",
          exp_date: "$_id.exp_date",
          product_name: "$productInfo.main.name",
          total_qty: 1,
          cnt: 1,
          hsn_code: 1,
          mrp: 1,
          conversion: 1,
          supplier: 1,
          unit: 1,
          bill_qty: 1,
          packing: 1,
          free_qty: 1,
          rate: 1,
          gst: 1,
          dis_amt: 1,
          dis_percent: 1,
          mfg_date: 1,
          createdBy: 1,
          organisation: 1,
          CreatedByDevice: 1,
          createdAt: 1,
        },
      },
    ]);

    res.status(200).json({ success: true, data: zeroStockProducts });
  } catch (error) {
    console.error("Error fetching zero stock products:", error);
    res.status(500).json({
      message: "Error fetching zero stock products.",
      error: error.message,
    });
  }
};

exports.getCreditReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    let filterObj = {};
    try {
      filterObj = JSON.parse(refId);
    } catch (e) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid refId format" });
    }
    const condition = { status: "active", pay_mode: "Credit" };

    if (filterObj?.from_date) {
      const date = getMidnightInIST(filterObj.from_date);
      condition.date = { $gte: new Date(date) };
    }

    if (filterObj?.to_date) {
      const date = getEndnightInIST(filterObj.to_date);
      condition.date = condition.date
        ? { ...condition.date, $lte: new Date(date) }
        : { $lte: new Date(date) };
    }
    const dataList = await RetailSalePos.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: { path: "$patient", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      {
        $unwind: {
          path: "$patient.department",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      {
        $unwind: {
          path: "$patient.consultant",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      {
        $unwind: { path: "$patient.sponsor", preserveNullAndEmptyArrays: true },
      },
      {
        $addFields: {
          productDetails: {
            $cond: {
              if: { $isArray: "$productDetails" },
              then: "$productDetails",
              else: [],
            },
          },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      {
        $addFields: {
          productDetails: {
            $map: {
              input: "$productDetails",
              as: "product",
              in: {
                product: "$$product.product",
                product_name: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$productInfo",
                        as: "info",
                        cond: { $eq: ["$$info._id", "$$product.product"] },
                      },
                    },
                    0,
                  ],
                },
                bill_qty: "$$product.bill_qty",
                rate: "$$product.rate",
                batch_no: "$$product.batch_no",
                gst: "$$product.gst",
                exp_date: "$$product.exp_date",
                amount: "$$product.amount",
                mrp: "$$product.mrp",
                mfg_date: "$$product.mfg_date",
                packing: "$$product.packing",
                disc_amt: "$$product.disc_amt",
                hsn_code: {
                  $ifNull: ["$$product.main.hsn_code", "-"],
                },
              },
            },
          },
        },
      },
    ]);

    const results = dataList.map((data) => ({
      receiptNo: data?.bill_no || "-",
      uhid: data?.uhid || "-",
      ipd_no: data?.ipd_no || "-",
      date: data?.date || "-",
      address: data?.patient?.address?.address || "-",
      patientName:
        data?.patient?.first_name || data?.patient?.last_name
          ? `${data?.patient?.name_suffix || ""} ${data?.patient?.first_name || ""
            } ${data?.patient?.last_name || ""}`.trim()
          : data?.patient_name || "-",
      mobile: data?.patient?.address?.mobile || "-",
      age: data?.patient?.dob ? `${ageCalculator(data?.patient?.dob)}Y` : "-",
      gender: data?.patient?.gender || "-",
      department: data?.patient?.department?.department || "-",
      doctor: data?.patient?.consultant?.name || data?.doctor_name || "-",
      sponsor: data?.patient?.sponsor?.name || "-",
      inv_no: data?.inv_no || "-",
      remarks: data?.remarks || "-",
      sale_mode: data?.sale_mode || "-",
      ledger: data?.ledger || "-",
      tax_type: data?.tax_type || "-",
      pay_mode: data?.pay_mode || "-",
      total_amt: data?.total_amt || "0",
      net_amt: data?.net_amt || "0",
      service_disc: data?.service_disc || "0",
      total_recpt: data?.total_recpt || "0",
      disc_amt: data?.disc_amt || "0",
      balance_amt: (data?.total_amt || 0) - (data?.total_recpt || 0),
      rec_amt_1: data?.recpt_1 || 0,
      rec_amt_2: data?.recpt_2 || 0,
      cgst: data?.cgst || 0,
      sgst: data?.sgst || 0,
      dis_amount: data?.dis_amount,
      bill_amount: data?.bill_amount,
    }));

    res.status(200).json({ success: true, data: results });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to get Credit Register Report");
  }
};

exports.getAllStockAdjustmentPrint = async (req, res) => {
  try {
    const refId = JSON.parse(req.query.refId);
    const fromDate = new Date(refId.from_date);
    const toDate = new Date(refId.to_date);
    toDate.setHours(23, 59, 59, 999);
    let filter = {
      date: {
        $gte: fromDate,
        $lte: toDate,
      },
    };
    const grnRecords = await StockAdjustment.find(filter)
      .populate("location", "warehouse_name")
      .populate("add_details.product", "main.name");
    const filteredGrns = grnRecords.map((grn) => {
      const grnObj = grn.toObject();
      return grnObj;
    });
    res.status(200).json({
      success: true,
      data: filteredGrns,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error fetching GRN records",
    });
  }
};

exports.getProductMasterPrint = async (req, res) => {
  try {
    const refId = JSON.parse(req.query.refId);
    const fromDate = new Date(refId.from_date);
    const toDate = new Date(refId.to_date);
    toDate.setHours(23, 59, 59, 999);
    let filter = {
      createdAt: {
        $gte: fromDate,
        $lte: toDate,
      },
    };
    const grnRecords = await ProductMaster.find(filter)
      .populate("main.manuf")
      .populate("main.category")
      .populate("main.group")
      .populate("main.sub_group");
    res.status(200).json({
      success: true,
      data: grnRecords,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error fetching Pharmacy Product Master",
    });
  }
};
