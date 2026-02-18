const mongoose = require("mongoose");

const bloodDetailsSchema = new mongoose.Schema({
  component: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "component",
  },
  blood_group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "bloodbankgroup",
  },
  quantity:Number,
  rate:Number,
  amount: Number,
  exp_date:Date,
  batch_no:String,
  serial_no:String,
  donor_disc: Number
});

const bloodRequestSchema = new mongoose.Schema({
  uhid: String,
  ipd_no: String,
  bill: {
    pay_mode: String,
  },
  request_no:{
   type:Number
  },
  blood_items: [bloodDetailsSchema],
  remarks: String,
  date: Date,
  time: String,
  blood_request_status:{
  type : String,
  enum: ["requested", "crossmatch", "cancelled","donor","issue"],
  default: "requested",
  },
  total_amt: Number,
  recpt_1: Number,
  recpt_2: Number,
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

module.exports = mongoose.model("bloodrequests", bloodRequestSchema);
