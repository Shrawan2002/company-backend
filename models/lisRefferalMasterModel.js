const mongoose = require("mongoose");

const lisreferralschema = mongoose.Schema({
  referral_type: {
    type: String,
    required: true,
  },

  alias_name: String,
  email_id: String,
  gender: String,
  referral_name: {
    type: String,
    required: true,
  },
  address: {
    country: String,
    town: String,
    state: String,
    address_1: String,
    address_2: String,
    city: String,
  },
  barcode_prefix: {
    type: String,
    unique: true,
  },

  mobile_no: {
    type: Number,
  },

  commision_details: {
    opd: Number,
    procedure: Number,
    indoor: Number,
    lab: Number,
  },

  status: {
    type: String,
    enum: ["active", "default", "inactive", "deleted"],
    default: "active",
    required: true,
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("LisReferralMaster", lisreferralschema);
