const mongoose = require("mongoose");

const discountauthoritySchema = new mongoose.Schema({
  DIS_AUTHORITY: {
    type: String,
  },

   LIMIT_TYPE: {
    type: String,
  },
  
});

module.exports = mongoose.model("discountauthoritymaster", discountauthoritySchema);
