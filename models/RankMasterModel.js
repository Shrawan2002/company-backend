const mongoose = require("mongoose");

const rankmasterSchema = new mongoose.Schema({
  rankname: {
    type: String,
    required: true,
    unique: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "default", "inactive"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("RankMaster", rankmasterSchema);
