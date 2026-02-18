const mongoose = require("mongoose");

const feegroupSchema = new mongoose.Schema({
  feegroup: {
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

module.exports = mongoose.model("Feegroup", feegroupSchema);
