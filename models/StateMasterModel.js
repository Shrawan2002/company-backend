const mongoose = require("mongoose");

const statemasterSchema = new mongoose.Schema({
  state: {
    type: String,
    required: true,
    unique: true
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
    default: new Date,
  },
});

module.exports = mongoose.model("state", statemasterSchema);
