const mongoose = require("mongoose");

const ProductDetailsSchema = new mongoose.Schema(
  {
    medicine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PharmacyProductMaster",
    },
    quantity: Number,
    gst:Number,
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PharmacyProductMaster",
    },
    rate: Number,
    amount: Number,
    exp_date: Date,
    batch_no: String,
    conversion:Number,
    packing: Number,
    type:{
      type : String,
      default:"Indent Medicine Return"
    },
    hsn_code : String,
  },
  { _id: false }
);

const TaxDetailsSchema = new mongoose.Schema(
  {
    gst: Number,
    taxable_amount: Number,
    cgst: Number,
    sgst: Number,
  },
  { _id: false }
);

const IndoorMedicineReturnSchema = new mongoose.Schema({
  indent_type: String,
  issue_no: String,
  indent_no: String,
  indent_date: Date,
  issue_type: String,
  to_org: String,
  uhid: String,
  ipd_no: String,
  pay_mode: String,
  remarks: String,
  date: Date,
  time: String,
  location: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "pharmacywarehouse",
  },
  patient_name: String,
  bank_cash: String,
  under_package_patient: String,
  indent_by: String,
  ref_no: String,
  productDetails: [ProductDetailsSchema],
  taxDetails: [TaxDetailsSchema],
  total_amt: Number,
  dis_per: Number,
  dis_amount: Number,
  bill_amount: Number,
  recpt_1: Number,
  recpt_2: Number,
  cgst: Number,
  sgst: Number,
  total_recpt: Number,
  balance: Number,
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
  "indoormedicinereturn",
  IndoorMedicineReturnSchema
);
