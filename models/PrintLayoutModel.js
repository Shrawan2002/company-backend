const mongoose = require("mongoose");

const PrintSchema = new mongoose.Schema({
  image: {
    type: String,
    default: "",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("printlayout", PrintSchema);
