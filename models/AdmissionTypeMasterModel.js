const mongoose = require("mongoose");

const AdmissiontypeSchema = new mongoose.Schema({
  admission_type: {
    type: String,
    required: true,
    unique: true,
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

module.exports = mongoose.model("admissiontypes", AdmissiontypeSchema);
