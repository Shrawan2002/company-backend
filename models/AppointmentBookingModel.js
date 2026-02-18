const mongoose = require("mongoose");

const appintmentschema = mongoose.Schema({
  date: Date,
  time: String,
  app_no: Number,
  patient_name: {
    type: String,
    required: true,
  },
  gender: String,
  mobile: String,
  dob: Date,
  country: String,
  state: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "states",
  },
  city: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "cities",
  },
  address: String,
  location: String,
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Doctor",
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Department",
  },
  town: String,
  category: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "sponsor",
  },
 patient_registeration:{
   type:Boolean,
   default:false
 },
  service: String,
  remarks: String,
  total: Number,
  recd: Number,
  bal: Number,
  receipt_mode: String,
  cheque_no: String,
  authorize: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ["active", "default", "inactive", "deleted"],
    default: "active",
    required: true,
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

module.exports = mongoose.model("appointment", appintmentschema);
