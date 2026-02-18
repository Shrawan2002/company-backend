const mongoose = require("mongoose");

const accountLedgerSchema = new mongoose.Schema({
  ledger_name: {
    type: String,
    required: true,
  },
  print_name: {
    type: String,
  },
  alias_name: String,
  opening_balance: Number,
  balance_type: String,
  groupname: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "accountgroupLedger",
  },
  method: String,
  pay_term: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "payterm",
  },
  trade_mode: String,
  country: String,
  city: String,
  mobile: String,
  state: String,
  address: String,
  zip_code: Number,
  contact_person: String,
  phone_no: Number,
  gst_code: String,
  email: String,
  designation: String,
  dealer_type: String,
  cin: String,
  pan_no: String,
  dl_no: String,
  gst_no: String,
  aadhar_no: String,
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive", "default", "deleted"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("AccountLedger", accountLedgerSchema);
