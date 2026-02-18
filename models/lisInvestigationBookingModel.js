const mongoose = require("mongoose");

const testserviceItemSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "listestmaster",
    },
    quantity: Number,
    rate: Number,
    amount: Number,
    disc_amt: Number,
    gst_amt: Number,
    net_amt: Number,
    sample_collected: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const investigationbookingSchema = new mongoose.Schema({
  barcode_no: Number,
  booking_mode: String,
  date: Date,
  time: String,
  bill_no: {
    type: String,
    unique: true
  },
  patient_suffix: String,
  patient_name: String,
  mobile: String,
  gender: String,
  age: String,
  age_in_days: Number,
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doctor",
  },
  guardian_type: String,
  guardian_name: String,
  address: String,
  ref_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ReferralMaster",
  },
  sponsor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "sponsor",
  },
  uhid: String,
  indent_no: Number,
  ipd_no: String,
  auth_code: String,
  balance_amt: Number,
  bank_cash: String,
  bill_type: String,
  cheque_no: String,
  disc_amt: Number,
  gst_amt: Number,
  net_amt: Number,
  out_sourced: String,
  pay_mode: String,
  rec_amt_1: Number,
  rec_amt_2: Number,
  service_disc: String,
  tds_amt: Number,
  total_amt: Number,
  total_qty: Number,
  total_recpt: Number,
  remarks: String,
  service_items: [testserviceItemSchema],
  status: {
    type: String,
    enum: ["active", "inactive", "deleted"],
    required: true,
    default: "active",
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

module.exports = mongoose.model(
  "investiagtionBooking",
  investigationbookingSchema
);
