const mongoose = require("mongoose");

const moduleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  img: String,
  baseRoute: {
    type: String,
    required: true,
  },
});

module.exports = mongoose.model("module", moduleSchema);
