const mongoose = require("mongoose");

const lissenitivitySchema = new mongoose.Schema({
  sensitivity_name: {
    type: String,
    required: true,
    unique: true,
  },
  sequence_no: {
    type: String,
    required: true,
    unique: true,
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

module.exports = mongoose.model("lisSensitivity", lissenitivitySchema);
