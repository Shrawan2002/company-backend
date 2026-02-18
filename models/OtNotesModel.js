const mongoose = require("mongoose");

const otNotesSchema = new mongoose.Schema({
  otnotes: {
    type: String,
    required: true
  },
  heading: {
    type: String,
    required: true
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

module.exports = mongoose.model("Otnotes", otNotesSchema);
