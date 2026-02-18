const mongoose = require("mongoose");

const lismachineSchema = new mongoose.Schema({
  machine_name: {
    type: String,
    required: true,
  },
  machine_code: {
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

module.exports = mongoose.model("LisMachineMaster", lismachineSchema);
