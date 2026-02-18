const mongoose = require("mongoose");

const specialitySchema = new mongoose.Schema({
  speciality: {
    type: String,
    required: true,
    unique: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive", "deleted"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("Speciality", specialitySchema);
