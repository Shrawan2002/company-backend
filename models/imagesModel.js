const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema({
  uuid: String,
  fieldname: String,
  originalname: String,
  encoding: String,
  mimetype: String,
  destination: String,
  filename: String,
  path: String,
  size: String,
});

module.exports = mongoose.model("image", imageSchema);
