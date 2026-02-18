const mongoose = require("mongoose");

const diagnosisgroupmaster = new mongoose.Schema({
  diagnosis_group: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive", "deleted"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("diagnosisgroup", diagnosisgroupmaster);
