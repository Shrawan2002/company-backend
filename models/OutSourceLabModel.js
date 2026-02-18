const mongoose = require("mongoose");

const outsourcelabSchema = new mongoose.Schema({
  lab_name: {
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

module.exports = mongoose.model("outsourcelab", outsourcelabSchema);
