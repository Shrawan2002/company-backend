const mongoose = require("mongoose");

const diseaseItemSchema = new mongoose.Schema(
  {
    disease_type: String,
    relation: String,
    description: String,
  },
  { timestamps: true },
  { _id: false }
);

const complaintsItemSchema = new mongoose.Schema(
  {
    complaint_type: String,
    duration: String,
  },
  { timestamps: true },
  { _id: false }
);

const allergyItemSchema = new mongoose.Schema(
  {
    allergy_type: String,
    description: String,
  },
  { timestamps: true },
  { _id: false }
);

const generalExamItemSchema = new mongoose.Schema(
  {
    exam_type: String,
    description: String,
  },
  { timestamps: true },
  { _id: false }
);

const clinicalExamItemSchema = new mongoose.Schema(
  {
    exam_type: String,
    description: String,
  },
  { timestamps: true },
  { _id: false }
);

const investigationItemSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceMaster",
    },
    type: String,
    doctor: String,
    quantity: Number,
    rate: Number,
    amount: Number,
    disc_amt: Number,
    gst_amt: Number,
    net_amt: Number,
  },
  { timestamps: true },
  { _id: false }
);

const prescriptionItemSchema = new mongoose.Schema(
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
      morning: String,
      noon: String,
      evening: String,
      night: String,
      days: String,
    },
    { timestamps: true },
    { _id: false }
  );

  const familyHistoryItemSchema = new mongoose.Schema(
    {
      disease: String,
      relation: String,
      description: String,
    
    },
    { timestamps: true },
    { _id: false }
  );




const IvfPatientHistorySchema = new mongoose.Schema({
  uhid: String,
  date: Date,
  time: String,
  disease_items: [diseaseItemSchema],
  complaint_items:[complaintsItemSchema],
  allergy_items:[allergyItemSchema],
  generalexam_items:[generalExamItemSchema],
  clinicalexam_items:[clinicalExamItemSchema],
  investigation_items:[investigationItemSchema],
  prescription_items:[prescriptionItemSchema],
  family_history:[familyHistoryItemSchema],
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

module.exports = mongoose.model("ivfpatienthistories", IvfPatientHistorySchema);
