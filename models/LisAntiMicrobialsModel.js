const mongoose = require("mongoose");

const lisantimicrobialsSchema = new mongoose.Schema({
  antimicrobials_name: {
    type: String,
    required: true,
  },
  sequence_no: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "default", "inactive"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("LisAntiMicrobials", lisantimicrobialsSchema);
