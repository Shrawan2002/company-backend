const mongoose = require("mongoose");

const controlunitSchema = new mongoose.Schema({
  control_name: {
    type: String,
    required: true,
    unique: true,
  },

  master_type: {
    type: String,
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

module.exports = mongoose.model("ControlUnit", controlunitSchema);
