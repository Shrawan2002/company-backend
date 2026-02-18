const mongoose = require("mongoose");

const tpaClaimAmountschema = mongoose.Schema({
  type: {
    type: String,
  },
  uhid:String,
  ipd_no:String,
  date:Date,
  bill_amt:Number,
  claim_id:String,
  initial_amt:{
    type:Number,
    default:0
  },
  initial_date: Date,
  initial_remarks:String,
  claim_amt:{
    type:Number,
    default:0
  },
  claim_date:Date,
  claim_remarks:String,
  approved_amt :{
    type:Number,
    default:0
  },
  approved_date:Date,
  approved_remarks:String,
  received_amt:{
    type:Number,
    default:0
  },
 received_date:Date,
received_remarks:String,
  tds_amt:{
    type:Number,
  },
  hospital_disc:Number,
  co_payment:Number,
  other_charges:Number,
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

module.exports = mongoose.model("tpaClaimAmounts",tpaClaimAmountschema);
