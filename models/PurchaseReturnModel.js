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


const addReturnDetailsSchema = new mongoose.Schema(
  {
    po_no:String,
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PharmacyProductMaster",
    },
    grn_no:String,
    hsn_code: String,
    packing: String,
    unit: String,
    po_qty: Number,
    bill_qty: Number,
    rqty : Number,
    fqty: Number,
    rate: Number,
    amount: Number,
    dis_amt: Number,
    taxable: Number,
    batch_no:String,
    mrp: Number,
    hsn_code: String,
    gst: Number,
    sgst: Number,
    cgst: Number,
    igst: Number,
    net_amt: Number,
    type:String,
    exp_date:Date,
    total_qty: Number,
    conversion:Number,
  },
  { _id: false }
);

const PurchaseReturnSchema = new mongoose.Schema({
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "AccountLedger",
  },
  ret_no: String,
  ret_date: Date,
  product_type: String,
  remarks: String,
  return_to_supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "AccountLedger",
  },
  location: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "pharmacywarehouse",
  },
  bill_qty: Number,
  stock: Number,
  rqty: Number,
  total_amt: Number,
  round_off: Number,
  net_amt: String,
  taxDetails: [TaxDetailsSchema],
  add_details: [addReturnDetailsSchema],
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

module.exports = mongoose.model("purchasereturn", PurchaseReturnSchema);
