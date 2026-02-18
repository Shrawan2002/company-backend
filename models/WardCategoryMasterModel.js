const mongoose = require("mongoose");

const wardCategoryMasterSchema = new mongoose.Schema({
  name: {
    type: String,
    unique: true,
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

module.exports = mongoose.model("wardCategoryMaster", wardCategoryMasterSchema);
