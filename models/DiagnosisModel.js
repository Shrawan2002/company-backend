const mongoose = require("mongoose");

const diagnosisSchema = new mongoose.Schema({
  diagnosis: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "default", "inactive"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("labdiagnosis", diagnosisSchema);
