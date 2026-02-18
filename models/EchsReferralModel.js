const mongoose = require("mongoose");

const EchsReferralSchema = new mongoose.Schema({
  date: {
    type: Date,
  },
  time: {
    type: String,
  },
  uhid: {
    type: String,
    required: true,
  },
  referral_date: {
    type: Date,
  },
  valid_from: {
    type: Date,
  },
  valid_to: {
    type: Date,
  },
  echs_ref_serial_no: {
    type: String,
  },
  date_of_membership: {
    type: String,
  },
  esm_name: {
    type: String,
  },
  ref_doctor: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Doctor",
  },
  claim_id: {
    type: String,
  },
  admission:{
    type:String
  },
  investigation:{
    type:String
  },
  consultation:{
    type:String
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

module.exports = mongoose.model("echsreferrals", EchsReferralSchema);
