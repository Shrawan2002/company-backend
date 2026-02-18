const mongoose = require("mongoose");

const doctorSchema = mongoose.Schema({
  address: {
    country: String,
    town: String,
    state: String,
    line: [String],
    city: String,
  },
  staff_type: {
    type: String,
    required: true,
  },
  code_alias: String,
  reg_no: String,
  type: {
    type: String,
    required: true,
  },
  gender: {
    type: String,
    required: true,
  },
  license_no: {
    type: String,
    required: true,
    unique: true,
  },
  name: String,
  mobile_no: {
    type: String,
    required: true,
  },
  doctor_unit: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "DoctorUnit",
  },
  qualification_details: {
    qualification_1: {
      type: String,
      required: true,
    },
    qualification_2: String,
    speciality: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Speciality",
    },
    designation: String,
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    job_exp: String,
  },
  other_details: {
    shift: {
      type: String,
      required: true,
    },
    opd_room: Number,
    opd_floor: Number,
    ot_doctor: {
      type: String,
      enum: ["Yes", "No"],
    },
    ot_booking_limit: Number,
    heading: [String],
    indoor_visit: String,
    reference: String,
    location: {
      type: String,
      required: true,
    },
    feegroup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Feegroup",
    },
    doctype: String,
    consultancy: String,
    vaccination: String,
    opd_allowed: {
      type: String,
      enum: ["Yes", "No"],
    },
    re_visit_validity: Number,
    free_revisits: Number,
    procedure: String,
  },
  status: {
    type: String,
    enum: ["active", "default", "inactive", "deleted"],
    default: "active",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now, // Automatically sets the time of creation
    required: true,
  },
});

module.exports = mongoose.model("Doctor", doctorSchema);
