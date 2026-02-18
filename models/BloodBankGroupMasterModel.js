const mongoose = require('mongoose');

const bloodbankgroupSchema = new mongoose.Schema({
  group: {
    type: String,
    required: true,
    unique: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive", "default","deleted"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model('bloodbankgroup',bloodbankgroupSchema);
