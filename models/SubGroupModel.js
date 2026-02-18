const mongoose = require("mongoose");

const subgroupSchema = new mongoose.Schema({
  groupname: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Group",
  },
  subgroupname: {
    type: String,
    required: true,
  },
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

module.exports = mongoose.model("SubGroup", subgroupSchema);
