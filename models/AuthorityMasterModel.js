const mongoose = require("mongoose");

const authorityMasterSchema = new mongoose.Schema({
  authority: {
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
    default: new Date,
  },
});

module.exports = mongoose.model("authorities", authorityMasterSchema);
