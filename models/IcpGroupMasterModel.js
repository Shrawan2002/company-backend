const mongoose = require('mongoose');

const icpgroupSchema = new mongoose.Schema({
  icp_group: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive", "cancel","deleted"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model('icpgroup', icpgroupSchema);
