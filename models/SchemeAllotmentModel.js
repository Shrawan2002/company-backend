const mongoose = require("mongoose");

const schemeallotementschema = mongoose.Schema({
  card_no: {
    type: String,
    required: true,
  },
  date: {
    type: String,
    required: true,
  },

  patient_name: {
    type: String,
    required: true,
  },
  address: String,
  country: String,
  state: String,
  city: String,
  mobile_no: {
    type: String,
    required: true,
  },
  aadhar_no: {
    type: String,
    required: true,
  },
  scheme_valid_from: {
    type: Date,
  },
  scheme_name: {
    type: String,
  },
  age: {
    type: Number,
  },
  gender: {
    type: String,
  },
  email: {
    type: String,
  },
  charge: {
    type: Number,
  },
  scheme_valid_to: {
    type: Date,
  },
  image: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ["active", "inactive", "deleted"],
    default: "active",
    required: true,
  },
  createdAt: {
    type: Date,
    createdAt: new Date(),
  },
});

module.exports = mongoose.model("SchemeAllotment", schemeallotementschema);
