const mongoose = require("mongoose");

const PrintOptionsSchema = new mongoose.Schema({
  printOption: { type: Number, default: 0 }, 
  
});

const PrintOptions = mongoose.model("printOptions", PrintOptionsSchema);

module.exports = PrintOptions;
