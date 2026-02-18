const mongoose = require("mongoose");

const ProductDetailsSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "PharmacyProductMaster",
  },
  quantity: Number,
  cost_price: Number,
  mrp: Number,
  sale_price: Number,
  batch_no: String,
  exp_date: Date,
});

const StockTransferVoucherAcceptSchema = new mongoose.Schema({
  doc_no:String,
  stock_transfer_no:String,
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
  "stocktransfervoucherAccept",
  StockTransferVoucherAcceptSchema
);
