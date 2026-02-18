const mongoose = require("mongoose");

const typeSchema = new mongoose.Schema({
  type: { type: String, default:"S" }
});

const type = mongoose.model("ServiceTypeModal", typeSchema);

module.exports = type;
