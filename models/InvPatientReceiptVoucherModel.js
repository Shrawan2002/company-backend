const mongoose = require("mongoose");

const patientReceiptVoucherSchema = new mongoose.Schema({
  ipd_no: {
    type : String,
  },
  uhid:{
    type:String
  },
  receipt_no: {
    type: String,
    required: true,
  },
  mobile: String,
  patient_name:String,
  type: String,
  payable_amt : Number,
  disc_amt : Number,
  ledger: {
    type: mongoose.Schema.Types.ObjectId,
     ref: "accountledgers"
  },
  date: Date,
  receipt_mode: String,
  rec_amt: Number,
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

module.exports = mongoose.model("invpatientreceiptvoucher", patientReceiptVoucherSchema);
