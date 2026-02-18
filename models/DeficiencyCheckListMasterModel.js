const mongoose = require("mongoose");

const deficiencySchema = new mongoose.Schema({
deficiency_checklist: {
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

module.exports = mongoose.model("deficiencychecklist", deficiencySchema);
