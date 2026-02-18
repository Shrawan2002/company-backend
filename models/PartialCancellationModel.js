const mongoose = require("mongoose");

const serviceItemSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceMaster",
    },
    voucher_type:"String",
    quantity: Number,
    amount: Number, 
    disc_amt: Number,
  },
  { _id: false }
);


const partialCancellationSchema = new mongoose.Schema({
  voucher_type:String,
    bill_no: {
    type: String,
    required: true,
  },
  uhid: String,
  ipd_no:String,
  cancellation_no:String,
  cancellation_date:Date,
  authority:{
    type: mongoose.Schema.Types.ObjectId,
      ref: "authorities",
  },
  cancel_reason:{
    type: mongoose.Schema.Types.ObjectId,
      ref: "ReasonMaster",
  },
  remarks:String,
  service_items: [serviceItemSchema],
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

module.exports = mongoose.model("partialcancellations", partialCancellationSchema);
