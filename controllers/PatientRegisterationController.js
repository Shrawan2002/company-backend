const PatientRegisterationModel = require("../models/PatientRegisterationModel");
const OpdRequisition = require("../models/OpdRequisitionModel");
const { ageCalculator } = require("../utils/common");
const PharmacyProductMaster = require("../models/PharmacyProductMasterModel");
const ListestmastersModel = require("../models/LisTestMasterModel");
const ServicemasterModel = require("../models/ServiceModel");
const VoucherSeries = require("../models/VoucherSeriesSetupModel");
const DepartmentModel = require("../models/DepartmentModel")
const Appointment = require("../models/AppointmentBookingModel")
const mongoose = require('mongoose');

const os = require("os");
exports.createPatientRegisteration = async (req, res) => {
  try {
    const { first_name, address, consultant, disc_type,app_no, ...otherDetails } =
      req.body;
    let validatedDiscType =
      disc_type && disc_type.trim() !== "" ? disc_type : null;
    // Check if all required fields are provided
    if (!consultant) {
      return res.status(400).json({
        success: false,
        message: "Consultant field is required.",
      });
    }

    // Fetch the voucher series for OPD Registration
    const voucherSeries = await VoucherSeries.findOne({
      voucher_type: "OPD REGISTRATION",
    });

    if (
      !voucherSeries ||
      !voucherSeries.add_details ||
      voucherSeries.add_details.length < 2
    ) {
      return res.status(500).json({
        success: false,
        message:
          "VoucherSeries add_details is missing or improperly structured.",
      });
    }

    // Use 0th index for UHID and 1st index for OP prefixes
    const uhidDetails = voucherSeries.add_details[0];
    const opDetails = voucherSeries.add_details[1];

    // Validate that the necessary fields are present
    if (
      !uhidDetails.prefix ||
      !uhidDetails.next_transaction_no ||
      !opDetails.prefix ||
      !opDetails.next_transaction_no
    ) {
      return res.status(500).json({
        success: false,
        message:
          "VoucherSeries add_details is missing required fields for UHID or OP.",
      });
    }

    // Determine today's start and end times for token number generation
    const today = new Date();
    const formattedToday = today.toISOString().split("T")[0]; // Get the date in 'YYYY-MM-DD' format

    // Check the last updated date for OP numbers
    const lastUpdatedDate = opDetails.updatedAt
      ? new Date(opDetails.updatedAt).toISOString().split("T")[0]
      : null;

    // Reset OP transaction number if the date has changed
    if (lastUpdatedDate !== formattedToday) {
      opDetails.next_transaction_no = "1"; // Reset to 1 for the new day
    }

    // Check if the patient already exists by UHID or name and mobile
    const existingPatient = await PatientRegisterationModel.findOne({
      uhid: otherDetails.uhid,
    })
      .sort({ visit_no: -1 }) // Sort by visit_no in descending order
      .exec();

    let newUhid;
    let visit_no;
    let op_no;
    let token_no;

    if (existingPatient) {
      // Existing patient: Keep UHID and increment visit_no
      newUhid = existingPatient.uhid;
      visit_no = existingPatient.visit_no ? existingPatient.visit_no + 1 : 2;

      // Generate OP number for the new visit
      const nextTransactionNumber = Number(opDetails.next_transaction_no);
      const paddedTransactionNumber = String(nextTransactionNumber).padStart(
        4,
        "0"
      );
      const day = String(today.getDate()).padStart(2, "0");
      const month = String(today.getMonth() + 1).padStart(2, "0");
      const year = String(today.getFullYear()).slice(-2);

      op_no = `${opDetails.prefix}${year}${month}${day}${paddedTransactionNumber}`;

      // Increment the next transaction number for OP and save
      opDetails.next_transaction_no = String(nextTransactionNumber + 1);
      await voucherSeries.save();
    } else {
      // New patient: Generate new UHID and assign visit_no = 1
      const nextTransactionNumber = Number(uhidDetails.next_transaction_no);
      newUhid = `${uhidDetails.prefix}${String(nextTransactionNumber).padStart(
        4,
        "0"
      )}`;
      visit_no = 1;

      // Increment the next transaction number for UHID and save
      uhidDetails.next_transaction_no = String(nextTransactionNumber + 1);
      await voucherSeries.save();

      // Generate OP number for the new patient
      const opTransactionNumber = Number(opDetails.next_transaction_no);
      const paddedOpNumber = String(opTransactionNumber).padStart(4, "0");
      const day = String(today.getDate()).padStart(2, "0");
      const month = String(today.getMonth() + 1).padStart(2, "0");
      const year = String(today.getFullYear()).slice(-2);

      op_no = `${opDetails.prefix}${year}${month}${day}${paddedOpNumber}`;

      // Increment the next transaction number for OP and save
      opDetails.next_transaction_no = String(opTransactionNumber + 1);
      await voucherSeries.save();
    }

    // Generate token number for today's visit
    const latestTodayToken = await PatientRegisterationModel.findOne(
      {
        createdAt: {
          $gte: new Date(today.setHours(0, 0, 0, 0)),
          $lte: new Date(today.setHours(23, 59, 59, 999)),
        },
        consultant,
      },
      "token_no"
    ).sort({ createdAt: "desc" });

    token_no = latestTodayToken ? latestTodayToken.token_no + 1 : 1;

    // Create the patient registration record
    const patientRegistration = await PatientRegisterationModel.create({
      ...otherDetails,
      first_name,
      address,
      app_no,
      uhid: newUhid,
      op_no,
      visit_no,
      token_no,
      disc_type: validatedDiscType,
      consultant,
      status: "active",
      createdAt: new Date(),
    });

    const appointment = await Appointment.findOne({ app_no });
    if (appointment) {
      if (!appointment.patient_registeration) {
        appointment.patient_registeration = true;
        await appointment.save();
      }
    } else {
      console.log("No appointment found with the given app_no:", app_no);
    }
    res.status(200).json({
      success: true,
      data: patientRegistration,
    });
  } catch (err) {
    console.error("Error creating patient registration:", err);
    res.status(500).json({
      success: false,
      message: "Failed to create patient registration.",
      error: err.message,
    });
  }
};



exports.getAllPatientRegisterations = async (req, res) => {
  try {
    const { name ,startDate , endDate} = req.query;
    const condition = {};
    if (startDate && endDate){
      const startOfDay = new Date(startDate);
      startOfDay.setHours(0, 0, 0, 0); 
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999); 
      condition.date = { $gte: startOfDay, $lte: endOfDay }; 
    }
    if (name) {
      const regex = { $regex: name, $options: "i" };
      condition["$or"] = [
        { uhid: regex },
        { ["address.mobile"]: regex },
        { ["address.aadhar"]: regex },
        { first_name: regex },
      ];
    }
    // Initialize the query with the condition
    let query = PatientRegisterationModel.find(condition)
      .populate("opd_type")
      .populate("department")
      .populate("ref_by")
      .populate("consultant")
      .populate("vertical")
      .populate("sponsor")
      .populate("guardian_type")
      .populate("covid.flu_type")
      .populate("consult_unit")
      .populate("credit.rank")
      .populate("disc_type")
      .populate({
        path: "address.state",
        model: "state",
        select: "state",
      });
    query = query.sort({ createdAt: -1 });
    query = query.limit(10);

    // Execute the query and get the data
    const patientData = await query;

    // Send the response
    res.status(200).json({
      success: true,
      patientData,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Patient Registeration List");
  }
};

exports.updatePatientRegisteration = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const patientRegisteration =
      await PatientRegisterationModel.findByIdAndUpdate(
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
      data: patientRegisteration,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Patient Registeration");
  }
};

exports.cancelPatientRegisteration = async (req, res) => {
  try {
    const { id } = req.params;
    const patientRegisteration =
      await PatientRegisterationModel.findByIdAndUpdate(id, {
        status: "inactive",
      });
    res.status(200).json({
      success: true,
      data: { ...patientRegisteration.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Patient Registeration");
  }
};

exports.deletePatientRegisteration = async (req, res) => {
  try {
    const { id } = req.params;
    const patientRegisteration =
      await PatientRegisterationModel.findByIdAndUpdate(id, {
        status: "deleted",
      });
    res.status(200).json({
      success: true,
      data: { ...patientRegisteration.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Patient Registeration");
  }
};

exports.getPatientRegisterationDetails = async (req, res) => {
  try {
    const { name } = req.query;
    const { uhid } = req.query;
    const condition = {};
    if (name) {
      const regex = { $regex: name, $options: "i" };
      condition["$or"] = [
        { uhid: regex },
        { ["address.mobile"]: regex },
        { first_name: regex },
      ];
    }
    let query = PatientRegisterationModel.find({
      ...(uhid && { uhid }),
      status: "active",
      ...condition,
    })
      .populate("opd_type")
      .populate("department")
      .populate("ref_by")
      .populate("consultant")
      .populate("vertical")
      .populate("guardian_type")
      .populate("sponsor");
    query = query.sort({ createdAt: -1 });
    query = query.limit(10);
    const patientData = await query;
    res.status(200).json({
      success: true,
      data: patientData,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to find patient");
  }
};

exports.getPatientRegisterationPrintDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await PatientRegisterationModel.findOne({ _id: id })
      .populate("opd_type")
      .populate("department")
      .populate("consultant")
      .populate("sponsor");
    const result = {
      uhid: data.uhid,
      op_no: data.op_no,
      gender: data.gender,
      name: `${data.name_suffix} ${data.first_name} ${data.last_name}`,
      guardian_name: data.guardian_name,
      token_no: data.op_no,
      pay_type: data.receipt_mode,
      opd_type: data.opd_type.type,
      patient_type: data.patient_type?.type,
      address: data.address.address,
      age: `${ageCalculator(data.dob)}Y`,
      department: data.department.department,
      consultant: data.consultant.name,
      opd_fee: data.reg,
      sponsor: data.sponsor.name,
      op_date: data.createdAt,
      mobile: data.address.mobile,
    };
    const temp = { ...result };
    console.log(temp);
    Object.keys(result).forEach((key) => {
      if (!result[key] && result[key] !== 0) {
        result[key] = "-";
      }
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to process data");
  }
};

exports.getPatientSearchdetails = async (req, res) => {
  const {department,date} = req.query;
  console.log(department,date,"HELLO DEPARTMENT IS HERE ")
  try {
    // Fetch patients based on query parameters and populate necessary fields
    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);

    // Build query object
    const query = {
      status: "active",
      department: department,
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    };

    const patient = await PatientRegisterationModel.find(query)
      .populate("opd_type")
      .populate("department")
      .populate("ref_by")
      .populate("consultant")
      .populate("vertical")
      .populate("guardian_type")
      .populate("sponsor")
      .populate({
        path: "address.state",
        model: "state",
        select: "state",
      })
      .populate({
        path: "address.city",
        model: "city",
        select: "city",
      });

    // Process each patient to attach merged fields from OpdRequisition
    const patientsWithVitals = await Promise.all(
      patient.map(async (p) => {
        // Fetch all matching OpdRequisitions for the patient, including the createdAt field
        const opdRequisitions = await OpdRequisition.find({
          uhid: p.uhid,
          status: "active",
        }).select(
          "-_id vital medicine complaints diagnos service_items createdAt"
        );

        // Initialize arrays to store merged data along with their createdAt fields
        let mergedVitals = [];
        let mergedComplaints = [];
        let mergedDiagnos = [];
        let mergedServiceItems = [];
        let mergedMedicines = [];

        // Loop through each OpdRequisition to merge fields, including createdAt
        for (const opd of opdRequisitions) {
          if (opd.vital) {
            // Push vital with createdAt
            mergedVitals.push({
              ...opd.vital._doc,
              createdAt: opd.createdAt,
            });
          }

          if (opd.complaints && opd.complaints.length > 0) {
            // Push each complaint with createdAt
            mergedComplaints.push(
              ...opd.complaints.map((complaint) => ({
                ...complaint._doc,
                createdAt: opd.createdAt,
              }))
            );
          }

          if (opd.diagnos && opd.diagnos.length > 0) {
            // Push each diagnos with createdAt
            mergedDiagnos.push(
              ...opd.diagnos.map((diagnos) => ({
                ...diagnos._doc,
                createdAt: opd.createdAt,
              }))
            );
          }

          if (opd.service_items && opd.service_items.length > 0) {
            for (const serviceItem of opd.service_items) {
              // Check the service ID type and populate accordingly
              let service = null;
              if (serviceItem.type === "L") {
                // If type is 'L', populate from listestmasters collection
                service = await ListestmastersModel.findById(
                  serviceItem.service
                ).select("test_name");
                service = service ? { test_name: service.test_name } : null;
              } else if (serviceItem.type === "S") {
                // If type is 'S', populate from servicemasters collection
                service = await ServicemasterModel.findById(
                  serviceItem.service
                ).select("service_name");
                service = service
                  ? { service_name: service.service_name }
                  : null;
              } else if (serviceItem.type === "R") {
                // If type is 'R', handle accordingly (example: return raw data)
                service = await ServicemasterModel.findById(
                  serviceItem.service
                ).select("service_name");
                service = service
                  ? { service_name: service.service_name }
                  : null;
              }

              mergedServiceItems.push({
                ...serviceItem._doc,
                createdAt: opd.createdAt,
                service: service, // Add the populated service
              });
            }
          }

          if (opd.medicine && opd.medicine.length > 0) {
            // Fetch medicine names from pharmacyproductmasters collection
            const medicineNames = await PharmacyProductMaster.find({
              _id: { $in: opd.medicine.map((m) => m.medicine_name) },
            }).select("main.name"); // Select only the 'main.name' field

            // Push each medicine with createdAt and fetched medicine name
            mergedMedicines.push(
              ...opd.medicine.map((med) => {
                const matchedMedicine = medicineNames.find(
                  (m) => m._id.toString() === med.medicine_name.toString()
                );
                return {
                  ...med._doc,
                  medicine_name: matchedMedicine
                    ? matchedMedicine.main.name
                    : "Unknown", // Fetch the name from the 'main' object
                  createdAt: opd.createdAt,
                };
              })
            );
          }
        }
        // Return the patient object along with the merged fields
        return {
          ...p._doc,
          vital: mergedVitals.length > 0 ? mergedVitals : null,
          medicine: mergedMedicines,
          complaints: mergedComplaints,
          diagnos: mergedDiagnos,
          service_items: mergedServiceItems,
        };
      })
    );

    // Respond with the processed data
    res.status(200).json({
      success: true,
      data: patientsWithVitals,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to find patient");
  }
};



exports.getAllPatientRegisterationsGynae = async (req, res) => {
  try {
    const { name, startDate, endDate } = req.query;
    const condition = {};

    // Filter by date range
    if (startDate && endDate) {
      const startOfDay = new Date(startDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      condition.date = { $gte: startOfDay, $lte: endOfDay };
    }

    // Filter by name or other identifiers
    if (name) {
      const regex = { $regex: name, $options: "i" };
      condition["$or"] = [
        { uhid: regex },
        { ["address.mobile"]: regex },
        { ["address.aadhar"]: regex },
        { first_name: regex },
      ];
    }

    // Find the department ID for 'Gynaecologist' first
    const gynaecologistDept = await DepartmentModel.findOne({ department: "Gynaecologist" });
    console.log(gynaecologistDept,"DEPARTMENT")

    if (gynaecologistDept) {
      // Filter by department '_id'
      condition["department"] = gynaecologistDept._id;
    } else {
      return res.status(404).json({
        success: false,
        message: "Department 'Gynaecologist' not found",
      });
    }

    // Initialize the query with the condition
    let query = PatientRegisterationModel.find(condition)
      .populate("opd_type")
      .populate("department")
      .populate("ref_by")
      .populate("consultant")
      .populate("vertical")
      .populate("sponsor")
      .populate("guardian_type")
      .populate("covid.flu_type")
      .populate("consult_unit")
      .populate("credit.rank")
      .populate("disc_type")
      .populate({
        path: "address.state",
        model: "state",
        select: "state",
      });

    query = query.sort({ createdAt: -1 });
    query = query.limit(10);

    // Execute the query and get the data
    const patientData = await query;

    // Send the response
    res.status(200).json({
      success: true,
      data: patientData,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Patient Registration List");
  }
};



exports.getAllPatientRegisterationsToday = async (req, res) => {
  try {
    const { patientName } = req.query;
    const condition = {};
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    condition.date = { $gte: startOfDay, $lte: endOfDay };
    condition.status = "active";
    condition["opd_status"] = { $nin: ["done", "defer"] };

    // If patientName is provided, add it to the condition
    if (patientName) {
      const consultantId = new mongoose.Types.ObjectId(patientName); 
      condition["consultant"] = consultantId;
    } else {
      // If patientName is not provided, return an empty result
      res.status(200).json({
        success: true,
        patientData: [],
      });
      return;
    }

    let query = PatientRegisterationModel.find(condition)
      .populate("opd_type")
      .populate("department")
      .populate("ref_by")
      .populate("consultant") 
      .populate("vertical")
      .populate("sponsor")
      .populate("guardian_type")
      .populate("covid.flu_type")
      .populate("consult_unit")
      .populate("credit.rank")
      .populate("disc_type")
      .populate({
        path: "address.state",
        model: "state",
        select: "state",
      });
    
    query = query.sort({ createdAt: -1 });
    const patientData = await query;

    res.status(200).json({
      success: true,
      patientData,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Patient Registration List");
  }
};



exports.getAllPatientRegisterationsTodayOpdDone = async (req, res) => {
  try {
    const { patientName } = req.query;
    console.log(patientName,"PATIENT NAME ")
    const condition = {};
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    condition.date = { $gte: startOfDay, $lte: endOfDay };
    condition.status = "active";
    condition.opd_status = 'done';
    if (patientName) {
      const consultantId = new mongoose.Types.ObjectId(patientName); 
      condition["consultant"] = consultantId;
    }
    let query = PatientRegisterationModel.find(condition)
      .populate("opd_type")
      .populate("department")
      .populate("ref_by")
      .populate("consultant") 
      .populate("vertical")
      .populate("sponsor")
      .populate("guardian_type")
      .populate("covid.flu_type")
      .populate("consult_unit")
      .populate("credit.rank")
      .populate("disc_type")
      .populate({
        path: "address.state",
        model: "state",
        select: "state",
      });
    query = query.sort({ createdAt: -1 });
    const patientData = await query;
    res.status(200).json({
      success: true,
      patientData,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Patient Registeration List");
  }
};


exports.getAllPatientRegisterationsTodayDefer = async (req, res) => {
  try {
    const { patientName } = req.query;
    const condition = {};
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    condition.date = { $gte: startOfDay, $lte: endOfDay };
    condition.status = "active";
    condition.opd_status = 'defer';
    if (patientName) {
      const consultantId = new mongoose.Types.ObjectId(patientName); 
      condition["consultant"] = consultantId;
    }
    let query = PatientRegisterationModel.find(condition)
      .populate("opd_type")
      .populate("department")
      .populate("ref_by")
      .populate("consultant") 
      .populate("vertical")
      .populate("sponsor")
      .populate("guardian_type")
      .populate("covid.flu_type")
      .populate("consult_unit")
      .populate("credit.rank")
      .populate("disc_type")
      .populate({
        path: "address.state",
        model: "state",
        select: "state",
      });
    query = query.sort({ createdAt: -1 });
    const patientData = await query;
    res.status(200).json({
      success: true,
      patientData,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Patient Registeration List");
  }
};

exports.OpdDOnePatientRegisteration = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const patientRegisteration = await PatientRegisterationModel.findByIdAndUpdate(
      id,
      {
        opd_status: "done",
        updatedBy:updatedByDevice,
        updatedAt: new Date(),
      },
      { new: true }
    );
    res.status(200).json({
      success: true,
      data: patientRegisteration,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to mark OPD as done");
  }
};




exports.DeferPatientRegisteration = async (req, res) => {
  try {
    const { id } = req.params;
    const patientRegisteration =
      await PatientRegisterationModel.findByIdAndUpdate(id, {
        opd_status: "defer",
      });
    res.status(200).json({
      success: true,
      data: { ...patientRegisteration.toJSON(), opd_status: "defer" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Defer Patient");
  }
};

exports.RevertPatientRegisteration = async (req, res) => {
  try {
    const { id } = req.params;
    const patientRegisteration =
      await PatientRegisterationModel.findByIdAndUpdate(id, {
        opd_status: "",
      });
    res.status(200).json({
      success: true,
      data: { ...patientRegisteration.toJSON(), opd_status: "" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Revert Patient");
  }
};