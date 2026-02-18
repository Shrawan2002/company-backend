const mongoose = require("mongoose");

const departmentUnitMasterSchema = new mongoose.Schema({
  name: {
    type: String,
    unique: true,
    require: true,
  },
  status: {
    type: String,
    enum: ["active", "default", "inactive", "deleted"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model(
  "departmentUnitMaster",
  departmentUnitMasterSchema
);
