const mongoose = require("mongoose");

const wardSchema = new mongoose.Schema({
  name: {
    type: String,
    unique: true,
    require: true,
  },
  price_category: String,
  gst_per: Number,
  is_gst_applicable: Boolean,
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

module.exports = mongoose.model("wardMaster", wardSchema);
