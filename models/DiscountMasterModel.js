const mongoose = require("mongoose");

const DiscountMasterSchema = new mongoose.Schema({

  DIS_TYPE: {
    type: String,
  },

  DOCTOR_SHARE: {
    type: String,
  },

  DIS_APPLICABLE: {
    type: String,
  },

  DISCOUNT_TYPE: {
    type: String,
  },

  DISCOUNT: {
    type: Number,
  },

  Status: {
    type: Boolean,
  },

});

module.exports = mongoose.model("discountmaster", DiscountMasterSchema);
