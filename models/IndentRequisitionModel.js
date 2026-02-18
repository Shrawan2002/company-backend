const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    medicine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PharmacyProductMaster",
    },
    test: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ListestPanel",
    },
    service_name: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceMaster",
    },
    quantity: {
      type: Number,
    },
    exp_date: Date,
    rate: Number,
    mrp: Number,
    batch_no: String,
   status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
    indent_issued: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const IndentRequisitionSchema = new mongoose.Schema({
  ipd_no: String,
  date: {
    type: Date,
  },
  time: String,
  uhid: String,
  indent_no: {
    type: String,
    required : true
  },
  indent_type: String,
  patient_type: String,
  patient_name: String,
  location_to:{
   type: mongoose.Schema.Types.ObjectId,
    ref: "pharmacywarehouse",
  },
  items: [itemSchema],
  authorize: {
    type: Boolean,
    default: false,
  },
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
  indent_done: {
    type: Boolean,
    default: false,
  },
  updatedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("indentrequisition", IndentRequisitionSchema);
