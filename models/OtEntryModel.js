const mongoose = require("mongoose");

const surgeryDetailsSchema = new mongoose.Schema(
  {
    region: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "region"
    },
    surgery: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceMaster"
    },
    surgery_type: String,
    sch_time: String,
    end_time: String,
  },
  { _id: false }
);

const diagnosisSchema = new mongoose.Schema(
  {
    add_diagnos: {
      type: String,
      required: true
    }
  },
  { _id: false }
);

const resourcesSchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor"
    },
    type: String
  },
  { _id: false }
);

const otEntrySchema = new mongoose.Schema({
  uhid: String,
  ipd_no: String,
  date: Date,
  time: String,
  ot_no: String,
  anaesthesia: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "anaesthesiamaster"
  },
  optheatre: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "operationtheatre"
  },
  surgery_items: [surgeryDetailsSchema],
  resource_detail: [resourcesSchema],
  diagnos_detail: [diagnosisSchema],
  remarks: String,
  pre_bp: String,
  pre_pulse: String,
  pre_temprature: String,
  pre_r_r: String,
  pre_spo2: String,
  post_bp: String,
  post_pulse: String,
  post_temprature: String,
  post_r_r: String,
  post_spo2: String,
  any_other: String,
  general_condition: String,
  post_operative_bp: String,
  post_operative_pulse: String,
  post_operative_temprature: String,
  post_operative_spo2: String,
  post_operative_r_r: String,
  Post_operative_urine_output: String,
  post_operative_artificial_ventilation: String,
  post_operative_orders: String,
  editorContent: String,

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

module.exports = mongoose.model("otentry", otEntrySchema);
