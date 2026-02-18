const mongoose = require("mongoose");

const unitSchema = new mongoose.Schema({
  unit: {
    type: String,
    require: true,
  },
  status: {
    type: String,
    enum: ["active", "inactive", "deleted","default"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("unitmaster", unitSchema);
