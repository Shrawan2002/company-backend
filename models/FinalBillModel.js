const mongoose = require("mongoose");

const finalBillSchema = new mongoose.Schema({
  uhid: {
    type: String,
    required: true,
  },
  ipd_no: {
    type: String,
    required: true,
  },
  net_amt: Number,
  tpa: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "sponsor",
  },
  date: Date,
  time: String,
  bill_no: String,
  balance_amt: Number,
  // authorised: {
  //   type: String,
  //   enum: ["Yes", "No"],
  //   default: "No",
  // },
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive"],
    default: "active",
  },
  createdBy: String,
  organisation: String,
  CreatedByDevice: String,
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("finalbill", finalBillSchema);
