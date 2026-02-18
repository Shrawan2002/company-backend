const mongoose = require("mongoose");

const locationmasterSchema = new mongoose.Schema({
  location: {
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

module.exports = mongoose.model("locationMaster", locationmasterSchema);
