const mongoose = require("mongoose");

const addDetailsSchema = new mongoose.Schema(
  {
    prefix: String,
    suffix: String,
    start_transaction_no: String,
    next_transaction_no: String,
    valid_from_date: {
      type: Date,
      default: Date.now,
    },
    valid_to_date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true
  },
  { _id: false }
);

const VoucherSeriesSetupSchema = new mongoose.Schema({
  voucher_type: {
    type: String,
  },
  remarks: String,
  type_id: {
    type: String,
  },
  add_details: [addDetailsSchema],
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

}, {
  timestamps: true
});

module.exports = mongoose.model("voucherseriessetup", VoucherSeriesSetupSchema);
