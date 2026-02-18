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
    po_no: Number,
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PharmacyProductMaster",
    },
    hsn_code:String,
    packing:String,
    conversion:Number,
    unit: String,
    cnt_no:String,
    po_qty: Number,
    bill_qty: Number,
    rqty: Number,
    fqty: Number,
    rate: Number,
    amount: Number,
    dis_amt: Number,
    taxable: Number,
    mrp: Number,
    hsn_code: String,
    gst: Number,
    sgst: Number,
    cgst: Number,
    igst: Number,
    net_amt: Number,
    total_qty: Number,
    type:String,
    exp_date:Date,
    batch_no:String,
  },
  { _id: false }
);

const ConsginmentReturnSchema = new mongoose.Schema({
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
  createdBy: String,
  updatedBy: String,
  organisation: String,
  CreatedByDevice: String,
  updatedByDevice: String,
  updatedAt: {
    type: Date,
  },
  status: {
    type: String,
    enum: ["active", "inactive", "deleted"],
    required: true,
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("consignmenreturn", ConsginmentReturnSchema);
