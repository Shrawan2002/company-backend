const mongoose = require("mongoose");


const addDetailsSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PharmacyProductMaster",
    },
   batch_no : String,
   exp_date : Date,
   stock : Number,
   bill_qty: Number,
   rate:Number,
   amount:Number,
   mrp:Number,
   sale_price:Number
  },
  { _id: false }
);

const PatientWiseConsumptionSchema = new mongoose.Schema({
  date:{
    type:Date
  },
 consumption_no : String,
  uhid: String,
  ipd_no : String,
  product_type: String,
  remarks: String,
  location: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "pharmacywarehouse",
  },
  add_details: [addDetailsSchema],
  total_amt: Number,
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

module.exports = mongoose.model("patientwiseconsumptions", PatientWiseConsumptionSchema);
