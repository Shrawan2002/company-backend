const mongoose = require("mongoose");

const ProductDetailsSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PharmacyProductMaster"
        },
        disc_amt:Number,
        disc_per :Number,
        bill_qty: Number,
        rate: Number,
        amount: Number,
        batch_no: String,
        gst: Number,
        exp_date: String,
        mfg_date: String,
        mrp: Number,
        hsn_code: String,
        packing: String,
        conversion:Number,
        type:String,
    },
    { _id: false }
);

const TaxDetailsSchema = new mongoose.Schema(
    {
        gst: Number,
        taxable_amount:Number,
        cgst: Number,
        sgst: Number,
    },
    { _id: false }
);

const RetailSalePOS = new mongoose.Schema({
    location: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'pharmacywarehouse',
    },
    product_type: String,
    pay_mode: String,
    remarks: String,
    sale_mode: String,
    inv_no: String,
    date: Date,
    ledger: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'AccountLedger',
    },
    tax_type: String,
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
    patient_name: String,
    uhid: String,
    doctor_name: String,
    ipd_no: String,
    status: {
        type: String,
        enum: ["active", "inactive", "deleted"],
        required: true,
        default: "active",
    },
    createdBy : String,
    updatedBy: String,
    organisation : String,
    CreatedByDevice : String,
    updatedByDevice : String,
    updatedAt: {
      type: Date,
    },
    createdAt: {
        type: Date,
        required: true,
    },
});

module.exports = mongoose.model("retailsalepos", RetailSalePOS);
