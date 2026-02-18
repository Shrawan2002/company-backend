const mongoose = require("mongoose");

const addDetailsSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PharmacyProductMaster",
    },
    location: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "pharmacywarehouse",
    },
    batch_no : String,
    exp_date:Date,
    current_stock:Number,
    unit_name:String,
    adj_qty:Number,
    new_qty:Number,
    reason : String,
    rate: Number
  },
);

const StockAdjustmentSchema = new mongoose.Schema({
  date: {
    type: Date,
  },
  remarks: String,
  adjustment_no: {
    type: String,
  },
  location: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "pharmacywarehouse",
  },
  add_details: [addDetailsSchema],
  status: {
    type: String,
    enum: ["active", "inactive", "deleted"],
    required: true,
    default: "active",
  },
   authorise: {
    type: String,
    enum: ["true", "false"],
    required: true,
    default: "false",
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

module.exports = mongoose.model("stockadjustments", StockAdjustmentSchema);
