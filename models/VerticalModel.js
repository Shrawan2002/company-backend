const mongoose = require("mongoose");

const verticalSchema = new mongoose.Schema({
  verticalname: {
    type: String,
    required: true,
    unique: true,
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

module.exports = mongoose.model("vertical", verticalSchema);
