const mongoose = require("mongoose");

const otPatientTransferSchema = new mongoose.Schema({
  uhid:String,
  ipd_no:String,
  date:Date,
  schedule_no: Number,
  ot_entry:String,
  check_in_time:String,
  check_out_time:String,
  optheatre:{
    type: mongoose.Schema.Types.ObjectId,
    ref: "operationtheatre",
  },
  status: {
    type: String,
    enum: ["active", "inactive", "deleted"],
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

module.exports = mongoose.model("otpatienttransfers", otPatientTransferSchema);
