const mongoose = require("mongoose");

const CheckListSchema = new mongoose.Schema(
  {
    Remarks: String,
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "deficiencychecklist",
    },
    doc: String,
    ok: String,
  },
  { _id: false }
);

const MrdFileReceiptVoucherSchema = new mongoose.Schema({
  ipd_no: String,
  uhid: String,
  remarks: String,
  recpt_no: Number,
  recpt_date: Date,
  mlc: String,
  checklist: [CheckListSchema],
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
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model(
  "mrdfilereceiptvoucher",
  MrdFileReceiptVoucherSchema
);
