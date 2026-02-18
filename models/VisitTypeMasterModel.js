const mongoose = require("mongoose");

const visitTypeMasterSchema = new mongoose.Schema({
  VISIT_TYPE: {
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

module.exports = mongoose.model("visitTypeMasters", visitTypeMasterSchema);
