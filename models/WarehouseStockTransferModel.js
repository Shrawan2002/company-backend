const mongoose = require("mongoose");

const addDetailsSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PharmacyProductMaster",
      default: null,
      required: false,
    },
    store_product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "storeproductmaster",
      default: null,
      required: false,
    },
    unit: {
      type: String,
      required: false,
    },
    requested_qty: {
      type: Number,
      required: false,
    },
    closing_qty: {
      type: Number,
      required: false,
    },
    mrp: {
      type: Number,
      required: false,
    },
    batch_no: {
      type: String,
      required: false,
    },
    cost_price: Number,
    sale_price: Number,
    status: {
      type: String,
      enum: ["request","voucher","accept"],
      required: true,
      default:"request",
    },
    exp_date: {
      type: Date,
      required: false,
    },
  },
);

const warehouseStockTransferRequestSchema = new mongoose.Schema({
  indent_no: {
    type: String,
  },
  date: Date,
  amd_no: {
    type: Number,
  },
  to_org: String,
  product_type: String,
  from_location: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "pharmacywarehouse",
  },
  to_location: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "pharmacywarehouse",
  },
  remarks: String,
  add_details: [addDetailsSchema],
  authorise:{
    type:String,
    default:false
  },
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
  "warestocktransferrequest",
  warehouseStockTransferRequestSchema
);
