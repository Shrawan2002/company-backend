const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    medicine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PharmacyProductMaster",
    },
    quantity: {
      type: Number,
    },
  },
  { _id: false }
);


const IpdIndentCancelSchema = new mongoose.Schema({
  cancel_no:String,
  ipd_no: String,
  date: {
    type: Date,
  },
  time: String,
  uhid: String,
  indent_no: {
    type: String,
  },
  indent_date:Date,
  indent_type: String,
  patient_type: String,
  items: [itemSchema],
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

module.exports = mongoose.model("ipdindentcancels", IpdIndentCancelSchema);
