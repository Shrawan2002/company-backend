const mongoose = require("mongoose");

const flutypeSchema = new mongoose.Schema({
  flutypename: {
    type: String,
    required: true,
    unique: true,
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

module.exports = mongoose.model("FluType", flutypeSchema);
