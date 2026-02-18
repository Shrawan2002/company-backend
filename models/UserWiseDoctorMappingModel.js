const mongoose = require("mongoose");

const userWiseDoctorMapping = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "user",
  },
  selectedDoctors: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    }
  ],
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive", "default", "deleted"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("userwisedoctormappings",userWiseDoctorMapping);
