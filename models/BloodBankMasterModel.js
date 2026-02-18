const mongoose = require("mongoose");

const BloodBankMasterSchema = new mongoose.Schema({
  blood_bank_name: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "default", "inactive", "deleted"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("bloodbankmaster", BloodBankMasterSchema);
