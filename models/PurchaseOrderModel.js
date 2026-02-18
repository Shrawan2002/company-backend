const mongoose = require("mongoose");
const TaxDetailsSchema = new mongoose.Schema(
    {
        gst: Number,
        taxable:Number,
        cgst: Number,
        sgst: Number,
    },
    { _id: false }
);

const addDetailsSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PharmacyProductMaster",
    },
    del_date: Date,
    unit: String,
    packing: String,
    order_qty: Number,
    free_qty: Number,
    total_qty: Number,
    rate: Number,
    amount: Number,
    disc_percent: Number,
    dis_amt: Number,
    taxable: Number,
    hsn_code: String,
    mrp: Number,
    gst: Number,
    sgst: Number,
    cgst: Number,
    igst: Date,
    net_amt: Number,
  },
  { _id: false }
);

const PurchaseOrderSchema = new mongoose.Schema({
  order_no: {
    type: String,
  },
  ref_no: Number,
  amd_no: {
    type: Number,
  },
  date: Date,
  type: String,
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "AccountLedger",
  },
  location: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "pharmacywarehouse",
  },
  del_date: String,
  del_mode: String,
  ther_carrier: String,
  currency: String,
  ex_rate: Number,
  product_type: String,
  total_qty: Number,
  total_amt: Number,
  total_tcd: Number,
  round_off: Number,
  net_amt: Number,
  remarks: String,
  taxDetails: [TaxDetailsSchema],
  add_details: [addDetailsSchema],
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

module.exports = mongoose.model("purchaseorders", PurchaseOrderSchema);
