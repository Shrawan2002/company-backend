const mongoose = require("mongoose");

const diagnosSchema = new mongoose.Schema(
  {
    add_diagnos: String,
  },
  { _id: false }
);

const medcineSchema = new mongoose.Schema(
  {
    medicine_name: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "PharmacyProductMaster",
    },
    unit: String,
    frequency_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "frequency",
    },
    dose_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "dose",
    },
    morning: String,
    noon: String,
    evening: String,
    night: String,
    days: String,
    name: String,
    doseName: String,
    frequencyName: String,
  },
  { _id: false }
);

const DischargeSummarySchema = new mongoose.Schema({
  ipd_no: {
    type: String,
    required: true,
  },
  uhid: {
    type: String,
    required: true,
  },
  patient_name: {
    type: String,
    required: true,
  },
  mobile: {
    type: Number,
  },
  adm_date: {
    type: String,
  },
  dis_date: {
    type: String,
  },
  summary_type: String,
  next_follow_up: String,
  date: Date,
  doc_no: Number,
  general_examination:String,
  diagnos: [diagnosSchema],
  patient_details: {
    jr_res_doc: String,
    discharge_mode: String,
  },
  other_details: {
    final_diagnosis: String,
    chief_complaints: String,
    past_history: String,
    history: String,
    personal_history: String,
    other_investigation: String,
    surgery_detail: String,
    course_in_hospital: String,
    condition_at_discharge: String,
    medicine: String,
  },
  clinical_examination: {
    consiouness_level: String,
    pulse: String,
    blood_pressure_systolic: String,
    blood_pressure_diastolic: String,
    temprature: String,
    respiratory_rate: String,
    chest: String,
    cvs: String,
    abdomen: String,
    cns: String,
    any_other: String,
    local_examination: String,
  },
  lab: {
    lab_investigation: String,
  },
  radiology: {
    radiology: String,
  },
  medicine: [medcineSchema],
  advice_on_discharge: {
    doctor_advice: String,
    emergency_contact_details: String,
  },
  status: {
    type: String,
    enum: ["active", "inactive", "deleted"],
    required: true,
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

module.exports = mongoose.model("DischargeSummary", DischargeSummarySchema);
