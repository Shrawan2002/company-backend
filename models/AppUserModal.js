// models/appUser.js

const mongoose = require("mongoose");

const AppUserschema = mongoose.Schema({
  patient_name: {
    type: String,
    required: true,
  },
  fatherName:String,
  gender: String,
  mobile: String,
  age: Number,
  country: String,
  state: String,
  city: String,
  address: String,
  status: {
    type: String,
    enum: ["active", "default", "inactive", "deleted"],
    default: "active",
    required: true,
  },
});

module.exports = mongoose.model("AppUser", AppUserschema);
