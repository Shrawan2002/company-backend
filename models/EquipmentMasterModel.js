const mongoose = require("mongoose");

const equimentMasterSchema = new mongoose.Schema({
equipment: {
        type: String,
        required: true,
      },
  equipmenttype: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'equimenttypemaster',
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

module.exports = mongoose.model("equimentmaster", equimentMasterSchema);
