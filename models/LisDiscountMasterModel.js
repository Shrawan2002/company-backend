const mongoose = require("mongoose");

const lisdiscountSchema = new mongoose.Schema({
  discount_name: {
    type: String,
    required: true,
  },

  effect_on_doctor_share: {
    type: String,
  },

  discount_applicable_on: {
    type: String,
  },

  discount_type: {
    type: String,
  },

  discount_percentage: {
    type: Number,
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

module.exports = mongoose.model("lisDiscountMaster", lisdiscountSchema);
