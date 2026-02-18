const mongoose = require("mongoose");

const dischargeSummaryTemplateMasterSchema = new mongoose.Schema({
  heading: {
    type: String,
    required: true
  },
  details: {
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

module.exports = mongoose.model("dischargesummarytemplatemasters", dischargeSummaryTemplateMasterSchema);
