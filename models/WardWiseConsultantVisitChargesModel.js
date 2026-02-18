const mongoose = require("mongoose");

const wardDetailsSchema = new mongoose.Schema(
  {
    ward: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "wardMaster",
    },
    quantity: Number,
    charge: Number,
  },
  { _id: false }
);

const wardWiseConsultantVisitChargeSchema = new mongoose.Schema({
   date: Date,
   time:String,
  consultant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doctor",
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department",
  },
  sponsor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "sponsor",
  },
  visit_type: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "visitTypeMasters",
  },
  doctor_shift : String,
  ward_charges: [wardDetailsSchema],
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

module.exports = mongoose.model(
  "wardwiseconsultantvisitcharges",
  wardWiseConsultantVisitChargeSchema
);
