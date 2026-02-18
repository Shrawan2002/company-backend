const mongoose = require("mongoose");

const patienttypeSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    unique: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive", "default"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("PATIENTType", patienttypeSchema);
