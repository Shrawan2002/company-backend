const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema(
  {
    complaints: {
      type: String,
      required: true,
    },
    duration: {
      type: String,
    },
  },
  { _id: false }
);

const diagnosSchema = new mongoose.Schema(
  {
    add_diagnos: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const serviceItemsSchema = new mongoose.Schema(
  {
    type: String,
    doctor: String,
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceMaster",
    },
    quantity: Number,
    rate: Number,
    amount: Number,
    disc_amt: Number,
    gst_amt: Number,
    net_amt: Number,
  },
  { _id: false }
);

const medicineSchema = new mongoose.Schema(
  {
    medicine_name: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PharmacyProductMaster",
    },
    unit: String,
    frequency_name: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "frequency",
    },
    dose: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "dose",
    },
    quantity:Number,
    morning: String,
    noon: String,
    evening: String,
    night: String,
    days: String,
  },
  { _id: false }
);

const opdrequisitionschema = new mongoose.Schema({
  date:Date,
  doc_no:String,
  uhid: {
    type: String,
    required: true,
  },
  vital: {
    bp_sys: String,
    diastol: String,
    abdomen: String,
    pulse: String,
    dm: String,
    asthma: String,
    ihd: String,
    con_level: String,
    temp: String,
    weight: String,
    resp_rate: String,
    chest: String,
    cvs: String,
    dre: String,
    cns: String,
    any_other: String,
    allergies: String,
    height: String,
    blood_group: String,
    pallor: String,
    icterus: String,
    clubbing: String,
    cyanos: String,
    jvp: String,
    lymphade: String,
    hydration: String,
  },
  complaints: [complaintSchema],
  other_remarks: String,
  diagnos: [diagnosSchema],
  service_items: [serviceItemsSchema],
  medicine: [medicineSchema],
  follow_up_date: String,
  follow_up_days: String,
  advice: String,
  remarks: String,
  opd_requisition: {
    type: String,
    enum: ["true", "false"],
    default: "false",
    required: true,
  },
  status: {
    type: String,
    enum: ["active", "inactive", "deleted"],
    default: "active",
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

module.exports = mongoose.model("opdrequisition", opdrequisitionschema);
