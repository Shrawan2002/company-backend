const mongoose = require("mongoose");

const mlcTypeSchema = new mongoose.Schema({
  mlc_type: {
    type: String,
    required: true,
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

module.exports = mongoose.model("mlctype", mlcTypeSchema);
