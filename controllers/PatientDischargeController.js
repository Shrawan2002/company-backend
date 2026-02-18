const PatientDischarge = require("../models/PatientDischargeModel");
const IpdPatients = require("../models/IndoorRegisterationModel");
const RoomModel = require('../models/RoomMasterModel')
const os = require('os'); 


exports.createpatientdischarge = async (req, res) => {
  try {
    // Generate a new document number for patient discharge
    const lastVoucher = await PatientDischarge.findOne({}, "doc_no").sort({
      createdAt: "desc",
    });
    let newDocNo = 1;
    const deviceName = os.hostname(); 
    if (lastVoucher) {
      newDocNo = lastVoucher.doc_no + 1;
    }

    // Create the patient discharge record
    const data = await PatientDischarge.create({
      ...req.body,
      doc_no: newDocNo,
      status: "active",
      createdAt: new Date(),
      CreatedByDevice: deviceName, 
    });

    // Update the admission status and discharge date in the IpdPatients collection
    await IpdPatients.findOneAndUpdate(
      { ipd_no: req.body.ipd_no },
      {
        $set: {
          admission_status: "discharged",
          discharge_date: new Date(),
        },
      }
    );

    // Find the room in roommasters and update the bed's occupy_status to 'F'
    const room = await RoomModel.findOne({
      _id: req.body.room_id, // Match the room ID from req.body
      "beds.bed_no": req.body.bed_no, // Match the bed number
      "beds.occupy_status": "B" // Check that the bed is occupied
    });

    if (room) {
      // Update the specific bed's occupy_status in the room's beds array
      const updatedBeds = room.beds.map(bed =>
        bed.bed_no === req.body.bed_no ? { ...bed, occupy_status: 'R' } : bed
      );

      // Save the updated room document
      room.beds = updatedBeds;
      await room.save();
    }

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Patient Discharge");
  }
};


exports.getAllpatientdischarge = async (req, res) => {
  const { name } = req.query; 
  try {
    const condition = {};
    const cleanName = name ? name.replace(/^(Mr\.|Mrs\.|Ms\.|Dr\.)\s+/i, '') : ''; 
    if (cleanName) {
      condition["$or"] = [
        { "patient_name": { $regex: cleanName, $options: "i" } },
        { "uhid": { $regex: cleanName, $options: "i" } },
        { "ipd_no": { $regex: cleanName, $options: "i" } }
      ];
    }
    const data = await PatientDischarge.find(condition, "-__v"); 
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


exports.updatepatientdischarge = async (req, res) => {
  try {
    const { id } = req.params;
    const  updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } = req.body;
    const patientdischarge = await PatientDischarge.findByIdAndUpdate(id, {
      ...updateData,
      status: "active",
      updatedAt : new Date(),
      updatedByDevice
    });
    res.status(200).json({
      success: true,
      data: {patientdischarge,status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Patient Discharge");
  }
};

exports.deletepatientdischarge = async (req, res) => {
  try {
    const { id } = req.params;
    const { ipd_no, bed_no } = req.body;

    // Find and delete the patient discharge record
    const deletedDischarge = await PatientDischarge.findByIdAndDelete(id);
    if (!deletedDischarge) {
      return res.status(404).json({ success: false, message: "Patient Discharge record not found" });
    }

    // Update the admission status in IpdPatients collection
    const updatedPatient = await IpdPatients.findOneAndUpdate(
      { ipd_no: ipd_no },
      {
        $set: {
          admission_status: "admit",
          discharge_date: null,
        },
      },
      { new: true }
    );

    // Find the room using room_id and update the bed's occupy_status to 'B'
    const room = await RoomModel.findOne({
      _id: deletedDischarge.room_id,  // Match the room_id from the deleted discharge record
      "beds.bed_no": bed_no,          // Match the bed number
      "beds.occupy_status": "F"       // Ensure the bed status is currently 'F'
    });

    if (room) {
      // Update the specific bed's occupy_status in the room's beds array
      const updatedBeds = room.beds.map(bed =>
        bed.bed_no === bed_no ? { ...bed, occupy_status: 'B' } : bed
      );

      // Save the updated room document
      room.beds = updatedBeds;
      await room.save();
    }

    res.status(200).json({ success: true, message: "Patient Discharge deleted successfully, bed status updated to 'B'." });
  } catch (err) {
    console.log("Error in deletepatientdischarge:", err);
    res.status(400).send("Failed to delete Patient Discharge");
  }
};



exports.getTodayPatientdischarge = async (req, res) => {
  try {
    const totalAmount = await PatientDischarge.aggregate([
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "amount" },
        },
      },
    ]);
    res.status(200).json({
      success: true,
      data: totalAmount,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Fetch today's Patient Discharge list");
  }
};

// Patient Discharge Request 
exports.createpatientdischargeRequest = async (req, res) => {
  const { ipd_no } = req.params; // Destructure from req.params
  console.log(ipd_no, "HELLO IPD NO");
  try {
    await IpdPatients.findOneAndUpdate(
      { ipd_no: ipd_no }, // Correct reference to ipd_no
      {
        $set: {
          admission_status: "requested_discharge",
        },
      }
    );
    res.status(200).json({ success: true, message: "Discharge request created successfully" });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create discharge request");
  }
};


exports.cancelpatientdischargeRequest = async (req, res) => {
  const { ipd_no } = req.params; // Destructure from req.params
  console.log(ipd_no, "HELLO IPD NO");
  try {
    await IpdPatients.findOneAndUpdate(
      { ipd_no: ipd_no }, // Correct reference to ipd_no
      {
        $set: {
          admission_status: "admit",
        },
      }
    );
    res.status(200).json({ success: true, message: "Discharge request cancel successfully" });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel discharge request");
  }
};






