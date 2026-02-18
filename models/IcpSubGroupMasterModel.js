const mongoose = require('mongoose');

const icpsubgroupSchema = new mongoose.Schema({
  icp_group: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'icpgroup',
  },
  icp_subgroup: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive", "deleted","Cancel"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model('icpsubgroup', icpsubgroupSchema);
