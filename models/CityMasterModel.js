const mongoose = require("mongoose");

const citymasterSchema = new mongoose.Schema({
  city: {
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

module.exports = mongoose.model("city", citymasterSchema);
