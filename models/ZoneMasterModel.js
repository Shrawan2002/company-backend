const mongoose = require("mongoose");

const zoneSchema = new mongoose.Schema({
  zone: {
    type: String,
    require: true,
  },
  status: {
    type: String,
    enum: ["active", "inactive", "deleted"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("zonemaster", zoneSchema);
