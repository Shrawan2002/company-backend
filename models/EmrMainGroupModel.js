const mongoose = require("mongoose");

const emrmaingroupSchema = new mongoose.Schema({
  emr_group_name: {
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

module.exports = mongoose.model("EmrMainGroup", emrmaingroupSchema);
