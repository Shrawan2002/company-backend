const mongoose = require("mongoose");

const ProductDetailsSchema = new mongoose.Schema(
    {
        inv_no: String,
        product_id: String,
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PharmacyProductMaster"
        },
        bill_qty: Number,
        type:{
            type:String,
            default:"Retail Return"
        },
        rate: Number,
        disc_amt:Number,
        disc_per: Number,
        mrp: Number,
        amount: Number,
        gst: Number,
        batch_no: String,
        exp_date: Date,
        Return_Qty: Number,
        conversion : Number,
        packing:Number,
    },
    { _id: false }
);

const TaxDetailsSchema = new mongoose.Schema(
    {
        gst: Number,
        TaxableAmount: Number,
        cgst: Number,
        sgst: Number,
    },
    { _id: false }
);

const RetailSaleReturn = new mongoose.Schema({
    retail_no: String,
    location: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'pharmacywarehouse',
    },
    ret_no: String,
    date: Date,
    account:  {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'AccountLedger',
    },
    remarks: String,
    pay_mode: String,
    bill_qty: String,
    ret_qty: Number,
    item_total_amt: Number,
    bill_dis: Number,
    round_off: Number,
    net_amt: Number,
    productDetails: [ProductDetailsSchema],
    taxDetails: [TaxDetailsSchema],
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

module.exports = mongoose.model("retailsalereturn", RetailSaleReturn);


