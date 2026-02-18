const mongoose = require("mongoose");

const opdTypeFeeSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true },
    other_charge: Number,
    discount: { type: Number, required: true },
    opd_type: { type: mongoose.Schema.Types.ObjectId, ref: "OPDType" },
  },
  { _id: false }
);

const doctorFeeSetupSchema = new mongoose.Schema({
  sponsor: { type: mongoose.Schema.Types.ObjectId, ref: "sponsor" },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
  opd_type_fee: [opdTypeFeeSchema],
  status: {
    type: String,
    enum: ["active", "inactive", "deleted"],
    required: true,
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("doctorFeeSetup", doctorFeeSetupSchema);
