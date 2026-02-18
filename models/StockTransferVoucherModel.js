const mongoose = require("mongoose");

const ProductDetailsSchema = new mongoose.Schema({
  requested_product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "PharmacyProductMaster",
  },
  issued_product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "PharmacyProductMaster",
  },
  requested_store_product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "storeproductmaster",
  },
  issued_store_product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "storeproductmaster",
  },
  requested_qty: Number,
  issued_quantity: Number,
  closing_qty: Number,
  cost_price: Number,
  mrp: Number,
  sale_price: Number,
  batch_no: String,
  exp_date: Date,
  requested_product_Stock: Number,
  approved: {
    type: Boolean,
    required: true,
    default: false,
  },
});

const StockTransferVoucherSchema = new mongoose.Schema({
  stock_transfer_no : String,
  indent_no : String,
  productDetails: [ProductDetailsSchema],
  remarks : String,
  status: {
    type: String,
    enum: ["active", "inactive", "deleted"],
    required: true,
    default: "active",
  },
  createdBy: String,
  updatedBy: String,
  organisation: String,
  CreatedByDevice: String,
  updatedByDevice: String,
  updatedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model(
  "stocktransfervouchers",
  StockTransferVoucherSchema
);
