const mongoose = require("mongoose");

const addDetailsSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PharmacyProductMaster",
    },
    req_qty :Number,
    curr_stock : Number,
    fifteen_days_cons: Number,
    thirty_days_cons:Number,
    remarks : String,
  },
  { _id: false }
);

const PurchaseRequisitionSchema = new mongoose.Schema({
  req_no: {
    type: String,
  },
  date: Date,
    location: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "pharmacywarehouse",
  },
    supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "AccountLedger",
  },
  product_type:String,
  add_details: [addDetailsSchema],
  remarks:String,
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

module.exports = mongoose.model("purchaserequisitions", PurchaseRequisitionSchema);
