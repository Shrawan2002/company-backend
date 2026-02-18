const mongoose = require("mongoose");

const ListTemplatesMasterSchema = new mongoose.Schema({
  test_name: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "ListestPanel",
  },
  main_group: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "MainGroup",
  },
  sub_group: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Testsubgroup",
  },
  description: {
    type: String,
  },
  editorContent: String,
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

module.exports = mongoose.model("LisTemplateMaster", ListTemplatesMasterSchema);
