// models/adminUser.js
const mongoose = require("mongoose");

const adminUserSchema = new mongoose.Schema({
  nameOfOrg: {
    type: String,
    required: true,
  },
  typeOfOrg: {
    type: String,
    required: true,
    enum: ["group", "hospital", "pharmacy", "lab"],
  },
  emailOfOrg: {
    type: String,
    required: true,
    unique: true,
  },
  phoneOfOrg: {
    type: String,
    required: true,
    unique: true,
  },
  addressOfOrg: {
    type: String,
    required: true,
  },
  cityOfOrg: {
    type: String,
    required: true,
  },
  stateOfOrg: {
    type: String,
    required: true,
  },
  pincodeOfOrg: {
    type: String,
    required: true,
  },
  nameOfadminOfOrg: {
    type: String,
    required: true,
  },
  emailOfAdmin: {
    type: String,
    required: true,
    unique: true,
  },
  phoneOfAdmin: {
    type: String,
    required: true,
    unique: true,
  },
  expireDate: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "default", "inactive"],
    default: "active",
  },
  password: {
    type: String,
    required: true,
  },
  token: {
    type: String,
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("AdminUser", adminUserSchema);
