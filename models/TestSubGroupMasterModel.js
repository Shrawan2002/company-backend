const mongoose = require("mongoose");

const testsubgroupSchema = new mongoose.Schema({
  sub_group: {
    type: String,
    required: true,
  },
  main_group: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "MainGroup"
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

module.exports = mongoose.model("Testsubgroup", testsubgroupSchema);
