const mongoose = require("mongoose");

const purchaseOrderTermsSchema = new mongoose.Schema({
  purchase_term: {
    type: String,
    required: true,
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

module.exports = mongoose.model("purchaseorderterms", purchaseOrderTermsSchema);
