const mongoose = require("mongoose");

const medicalemergencySchema = new mongoose.Schema({
  emergency: {
    type: String,
    required: true,
    unique: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("MedicalEmergency", medicalemergencySchema);
