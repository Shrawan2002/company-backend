const mongoose = require("mongoose");

const operationtheatreSchema = new mongoose.Schema({
    operationtheatre: {
    type: String,
    required: true,
  },
  overlooklimit: {
    type: String,
    required: true,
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

module.exports = mongoose.model("operationtheatre", operationtheatreSchema);
