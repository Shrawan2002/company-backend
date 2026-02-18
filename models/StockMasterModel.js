const mongoose = require("mongoose");

const StockMasterSchema = new mongoose.Schema({
  doc_no: {
    type: String,
  },
  productDetails: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PharmacyProductMaster",
      },
      date: {
        type: Date,
        default: Date.now,
      },
      inQty: {
        type: Number,
      },
      outQty: {
        type: Number,
      },
      purRate: {
        type: Number,
      },
      saleRate: {
        type: Number,
      },
      purAmount: {
        type: Number,
      },
      type: {
        type: String,
      },
      consignment_no: {
        type: String,
      },
      grn_no: {
        type: String,
      },
      cnt_no: {
        type: String,
      },
      saleAmount: {
        type: Number,
      },
      challan_no: {
        type: String,
      },
      po_no: String,
      batch_no: String,
      mfg_date: Date,
      exp_date: Date,
      mrp: Number,
      conversion: Number,
      location: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "pharmacywarehouse",
      },
      hsn_code: {
        type: String,
        // required: true,
      },
      mrp: {
        type: Number,
        // required: true
      },
      conversion: Number,
      supplier: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "AccountLedger",
      },
      unit: {
        type: String,
        // required: true,
      },
      bill_qty: {
        type: Number,
        // required: true,
      },
      packing: {
        type: String,
        // required: true
      },
      free_qty: {
        type: Number,
      },
      rate: {
        type: Number,
        // required: true,
      },
      gst: Number,
      dis_amt: {
        type: Number,
      },
      dis_percent: {
        type: Number,
      },
      batch_no: {
        type: String,
      },
      total_qty: {
        type: Number,
        // required: true,
      },
      mfg_date: {
        type: Date,
      },
      exp_date: {
        type: Date,
      },
    },
  ],
  createdBy: String,
  organisation: String,
  CreatedByDevice: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const StockMaster = mongoose.model("StockMaster", StockMasterSchema);

module.exports = StockMaster;
