const mongoose = require("mongoose");

const lislabauthoritydoctormsterschema = mongoose.Schema({
  doctor: {
    type: String,
    required: true,
  },
  heading_1: String,
  heading_2: String,
  heading_3: String,
  signature: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive", "default", "deleted"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model(
  "LislabAuthorityDoctorMaster",
  lislabauthoritydoctormsterschema
);
