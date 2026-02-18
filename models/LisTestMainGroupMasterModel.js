const mongoose = require("mongoose");

const testmaingroupSchema = new mongoose.Schema({
  main_group: {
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

module.exports = mongoose.model("MainGroup", testmaingroupSchema);
