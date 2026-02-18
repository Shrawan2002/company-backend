const mongoose = require("mongoose");

const StoreStockMasterSchema = new mongoose.Schema({
  productDetails: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "storeproductmaster",
      },
      cnt: {
        type: String,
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
      warranty_upto:Date,
      number_of_service_period:Number,
      service_period: String,
      free_service: Number,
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

const StockMaster = mongoose.model("StoreStockMaster", StoreStockMasterSchema);

module.exports = StockMaster;
