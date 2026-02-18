const mongoose = require("mongoose");

const receiptVoucherSchema = new mongoose.Schema({
  ipd_no: {
    type: String,
    required: true,
  },
  receipt_no: {
    type: String,
    required: true,
    unique: true,
  },
  date: Date,
  time: String,
  cash_bank: String,
  payment_mode: String,
  payment_type: String,
  cash: Number,
  bank: Number,
  received_amount: Number,
  remarks: String,
  status: {
    type: String,
    enum: ["active", "inactive"],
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

module.exports = mongoose.model("receiptVoucher", receiptVoucherSchema);
