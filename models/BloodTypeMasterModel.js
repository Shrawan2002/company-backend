const mongoose = require("mongoose");

const bloodtypemasterSchema = new mongoose.Schema({
  blood_type: {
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
  },
});

module.exports = mongoose.model("bloodtype", bloodtypemasterSchema);
