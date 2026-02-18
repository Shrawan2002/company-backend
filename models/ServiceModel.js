const mongoose = require("mongoose");

const serviceItemSchema = new mongoose.Schema(
  {
    type: String,
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceMaster",
    },
  },
  { _id: false }
);

const LabItemSchema = new mongoose.Schema(
  {
    type: String,
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ListestMaster",
    },
  },
  { _id: false }
);

const serviceSchema = mongoose.Schema({
  service_name: {
    type: String,
    required: true,
  },
  service_code: String,
  type: String,
  main_group: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "group",
  },
  sub_group: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "SubGroup",
  },
  service_items: [serviceItemSchema],
  lab_items: [LabItemSchema],
  opd_charges: Number,
  ipd_charges: Number,
  daily_service: String,
  charges_editable: String,
  min_charges: Number,
  max_charges: Number,
  time_bound_charges: String,
  quantity_editable: String,
  acknowledge_required: String,
  appointment_service: String,
  gst: Number,
  hsn_code: String,
  service_description: String,
  payment_mode: String,
  discount_allowed: String,
  multiple_sitting: String,
  outsourced: String,
  outsourced_service_provider: String,
  default_service: String,
  restrict_general: String,
  available_for: String,
  surgery: String,
  package: String,
  icu_days: String,
  progress_sheet: String,
  provided_by: String,
  reporting: String,
  free_visit: Number,
  ivf_package: String,
  procedure_report: Boolean,
  bill_by_nurse: Boolean,
  allow_Scheme_discount: Boolean,
  status: {
    type: String,
    enum: ["active", "inactive", "deleted", "default"],
    default: "active",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now, // Automatically sets the time of creation
    required: true,
  },
});

module.exports = mongoose.model("ServiceMaster", serviceSchema);
