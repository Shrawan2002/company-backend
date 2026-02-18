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
    unit: String,
    po_no: String,
    po_qty: Number,
    bill_qty: Number,
    free_qty: Number,
    loose_qty: Number,
    rec_qty: Number,
    pen_qty: Number,
    rate: Number,
    amount: Number,
    dis_percent: Number,
    dis_amt: Number,
    taxable: Number,
    batch_no: String,
    packing: Number,
    conversion: Number,
    mfg_date: Date,
    exp_date: Date,
    mrp: Number,
    sal_rate: Number,
    sal_dis: Number,
    hsn_code: String,
    gst: Number,
    gst_amt:Number,
    sgst: Number,
    cgst: Number,
    igst: Number,
    net_amt: Number,
    total_qty: Number,
    per_piece_rate: Number,
    type: String,
  },
  { _id: false }
);

const ConsginmentSchema = new mongoose.Schema({
  cnt_date: {
    type: Date,
    default: Date.now(),
  },
  cnt: String,
  amd_no: {
    type: Number,
  },
 taxDetails: [TaxDetailsSchema],
  type: String,
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "AccountLedger",
  },
  invoice_no: String,
  product_type: String,
  invoice_from: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "AccountLedger",
  },
  invoice_date: {
    type: Date,
    default: Date.now(),
  },
  location: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "pharmacywarehouse",
  },
  total_qty: Number,
  total_amt: Number,
  total_disc_per: Number,
  total_disc_amt : Number,
  round_off: Number,
  net_amt: Number,
  remarks: String,
  gst_inclusive:String,
  add_details: [addDetailsSchema],
  status: {
    type: String,
    enum: ["active", "inactive", "deleted"],
    required: true,
    default: "active",
  },
  in_stock_master: {
    type: Boolean,
    default: false,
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

module.exports = mongoose.model("consignmentreceipt", ConsginmentSchema);
