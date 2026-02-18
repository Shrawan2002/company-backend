const mongoose = require("mongoose");

const patientHistorySchema = new mongoose.Schema(
  {
    married_year: { type: Number },
    marriage_no: { type: Number },
    previous_delivery: { type: String },
    delivery_type: { type: String },

  },
  {_id: false}
);

const menstrualHistorySchema = new mongoose.Schema(
  {
    previous_cycle: { type: String },
    present_cycle: { type: String },
    dysmenorrhea_type: { type: String },
    last_menustral_date: { type: Date },
    previous_cycle_type: { type: String },
    present_cycle_type: { type: String },
    days: { type: String },
    dysmenorrhea: { type: String },
    details: { type: String }
  },
  {_id: false}
);

const infertilityDetailsSchema = new mongoose.Schema(
  {
    primary_infertility: { type: Number },
    secondary_infertility: { type: String },
    abortion: { type: String },
    dnc: { type: String },
    doctor: { type: String },
    mtp: { type: String },
    mtp_by_doctor: { type: String },
    iud: { type: String },
    nnd: { type: String },
    other: { type: String }
  },
  {_id: false}
);

const obstetricDetailsSchema = new mongoose.Schema(
  {
    g: { type: String },
    p: { type: String },
    l: { type: String },
    mtp: { type: String }
  },
  {_id: false}
);

const medicalHistorySchema = new mongoose.Schema(
  {
    tb: { type: String },
    dm: { type: String },
    ht: { type: String },
    tb_fix: { type: String },
    dm_years: { type: String },
    dm_fix: { type: String },
    ht_details: { type: String },
    other: { type: String }
  }
);

const infertilityTreatmentSchema = new mongoose.Schema(
  {
    laproscopy: { type: String },
    hystroscopic: { type: String },
    hsg: { type: String },
    medical_treatement: { type: String },
    iui: { type: String },
    ivf_csi: { type: String }
  },
  {_id: false}
);

const familyHistorySchema = new mongoose.Schema(
  {
    disease: { type: String },
    relation: { type: String },
    description: { type: String }
  },
  {_id: false}
);

const personalHistorySchema = new mongoose.Schema(
  {
    breast_discharge: { type: String },
    hirsutism: { type: String },
    white_discharge: { type: String },
    dysmenorrhea: { type: String },
    breast_side: { type: String },
    discharge_type: { type: String },
    details: { type: String }
  },
  {_id: false}
);

const surgicalHistorySchema = new mongoose.Schema(
  {
    surgery: { type: String, enum: ['Yes', 'No'] },
    laparoscopy: { type: String, enum: ['Yes', 'No'] },
    uterus: { type: String },
    fibroid: { type: String },
    rt_ovary: { type: String },
    rt_tube: { type: String },
    pod: { type: String },
    endometriosis: { type: String },
    adhension: { type: String },
    operative_procedure: { type: String },
    hystroscopy: { type: String,  },
    uterian_cavity: { type: String },
    rt_ostia: { type: String },
    lt_ostia: { type: String },
    laparoscopy_date: { type: Date },
    laparoscopy_by_doctor: { type: String },
    hystroscopy_date: { type: Date },
    hystroscopy_by_doctor: { type: String },
    uterian_cavity_details: { type: String },
    rt_ostia_details: { type: String },
    lt_ostia_details: { type: String }
  },
  {_id: false}
);

const ovulationRowSchema = new mongoose.Schema({
  date: { type: Date },
  day: { type: String },
  rightOvary: { type: String },
  leftOvary: { type: String },
  emr: { type: String },
  comment: { type: String }
});

const ovulationHistorySchema = new mongoose.Schema({
  date: { type: Date },
  lmp_date: { type: Date },
  indication: { type: String },
  down_regulation: { type: String },
  day: { type: String },
  tablet: { type: String },
  follow_up_date: { type: Date },
  injection: { type: String },
  called_for: { type: String },
  ovulationRows: [ovulationRowSchema]
});

const IvfTreatementSchema = new mongoose.Schema({
  uhid: String,
  date: Date,
  time: String,
  patient_history: [patientHistorySchema],
  menustral_history:[menstrualHistorySchema],
  infertility_details:[ infertilityDetailsSchema],
  obsteric_details:[obstetricDetailsSchema],
  medical_history:[medicalHistorySchema],
  infertility_treatement:[infertilityTreatmentSchema],
  personal_history:[personalHistorySchema],
  surgical_history:[surgicalHistorySchema],
  family_history:[familyHistorySchema],
  ovulation_study:[ovulationHistorySchema],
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

module.exports = mongoose.model("ivftreatments", IvfTreatementSchema);
