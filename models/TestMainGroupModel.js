const mongoose = require("mongoose");

const TestMainGroupSchema = new mongoose.Schema({
  INVOICE_NO: {
    type: Number,
  },
  Status: {
    type: Boolean,
  },
});

module.exports = mongoose.model("testmaingroup", TestMainGroupSchema);
