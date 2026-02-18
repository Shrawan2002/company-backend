const mongoose = require("mongoose");
const { required } = require("nodemon/lib/config");

const patientRegisterationSchema = mongoose.Schema({
  app_no: Number,
  reg_no: Number,
  date: Date,
  time: String,
  receipt_mode: String,
  charge: {
    type: String,
    enum: ["true", "false"],
    default: "false",
  },
  disc_type: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Discount",
    default: null,
  },
  address: {
    country: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    pincode: Number,
    id_type: String,
    id_no: String,
    area: String,
    state: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "state",
    },
    email: String,
    aadhar: String,
    district: String,
    city: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "city",
    },
    mobile: {
      type: String,
      required: true,
    },
    alt_mobile: String,
    employee_id: String,
  },
  opd_type: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "OPDType",
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Department",
  },
  ref_by: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "ReferralMaster",
  },
  reg_loc: String,
  consultant: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Doctor",
  },
  vertical: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "vertical",
  },
  gender: {
    type: String,
    required: true,
  },
  nationality: {
    type: String,
    required: true,
  },
  sponsor: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "sponsor",
  },
  blood_group: {
    type: String,
    required: true,
  },
  religion: {
    type: String,
    required: true,
  },
  first_name: {
    type: String,
    trim: true,
    required: true,
  },
  dob: {
    type: Date,
    required: true,
  },
  name_suffix: String,
  consult: Boolean,
  correspondance: {
    country: String,
    address: String,
    area: String,
    state: String,
    city: String,
    pincode: String,
    emergency_contact: {
      relation: String,
      name: String,
      email: String,
      mobile: String,
      address: String,
    },
  },
  covid: {
    symptom: String,
    travel: String,
    history: String,
    report: String,
    suspected_health_care: String,
    screen_for_sari: String,
    antibody_testing: String,
    brought_from: String,
    flu_type: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FluType",
    },
    brought_by: String,
    first_date: Date,
  },
  reg: Number,
  cons: Number,
  disc: Number,
  total: Number,
  recd: Number,
  bal: Number,
  other_charge: Number,
  app_no_date: String,
  op_no: String,
  mother_name: String,
  consult_unit: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "DoctorUnit",
  },
  uhid: {
    type: String,
  },
  token_no: {
    type: Number,
  },
  visit_no: Number,
  last_name: String,
  guardian_type: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "RelationMaster",
  },
  guardian_name: { type: String,required:true },
  payment_mode: String,
  remarks: String,
  chq_card_no: String,
  credit: {
    rank: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RankMaster",
    },
    card_no: String,
    date_reg: Date,
    esm_uhid: String,
    card_type: String,
    emp_id: String,
    reg_number: String,
    rel_esm: String,
    service_no: String,
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive", "deleted"],
    default: "active",
  },
  opd_status: {
    type: String,
    required: true,
    enum: ["call","done", "defer"],
    default:"call"
  },
  createdBy: String,
  updatedBy: String,
  organisation: String,
  CreatedByDevice: String,
  updatedByDevice: String,
  updatedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("PatientRegisteration", patientRegisterationSchema);
