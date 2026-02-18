const mongoose = require("mongoose");

const payemtRefundVoucherSchema = new mongoose.Schema({
  ipd_no: {
    type: String,
    required: true,
  },
  doc_no: {
    type: String,
    required: true,
    unique: true,
  },
  date: Date,
  time: String,
  cash_bank: String,
  payment_mode: String,
  payment_type: String,
  amount: Number,
  remarks: String,
  status: {
    type: String,
    enum: ["active", "inactive"],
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

module.exports = mongoose.model(
  "paymentRefundVoucher",
  payemtRefundVoucherSchema
);
