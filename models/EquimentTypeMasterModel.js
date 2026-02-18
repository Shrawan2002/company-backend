const mongoose = require("mongoose");

const equimentTypeMasterSchema = new mongoose.Schema({
  equipmenttype: {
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

module.exports = mongoose.model("equimenttypemaster", equimentTypeMasterSchema);
