const mongoose = require("mongoose");

const PatientDischargeSchema = new mongoose.Schema({
  date: Date,
  time: String,
  ipd_no: {
    type: String,
    required: true,
  },
  uhid: {
    type: String,
    required: true,
  },
  patient_name: String,
  sponsor: String,
  ward_name: String,
  room: String,
  room_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "roomMaster",
  },
  bed_no: String,
  doc_no: {
    type: Number,
    required: true,
    unique: true,
  },
  discharge_mode: {
    type: String,
    required: true,
  },
  health_condition: {
    type: String,
    required: true,
  },
  remarks: String,
  status: {
    type: String,
    enum: ["active", "inactive"],
    required: true,
    default: "active",
  },
  createdBy : String,
  updatedBy: String,
  organisation : String,
  CreatedByDevice : String,
  updatedByDevice : String,
  updatedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("patientdischarge", PatientDischargeSchema);
