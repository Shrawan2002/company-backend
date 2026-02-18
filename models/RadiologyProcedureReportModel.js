const mongoose = require("mongoose");


const RadiologyProcedureReportSchema = new mongoose.Schema({
    diagnosis_name: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "radiologydiagnosis",
    },
    date: {
        type: Date
    },
    doc_date: {
        type: Date
    },
    rep_doctor:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"RadiologyAuthorityDoctorMaster"
    },
    doc_no: Number,
    time: String,
    report_no: Number,
    uhid: String,
    ipd_no: String,
    patient_name: String,
    sponsor: String,
    consultant: String,
    gender: String,
    age: Number,
    service_name: {
        type: mongoose.Schema.Types.ObjectId,
          ref: "ServiceMaster"
    },
    template_name: String,
    editorContent: String,
    authorize: {
        type: Boolean,
        default: false
    },
    status: {
        type: String,
        required: true,
        enum: ["active", "inactive", "deleted"],
        default: "active",
    },
    createdBy : String,
    updatedBy: String,
    organisation : String,
    CreatedByDevice : String,
    updatedByDevice : String,
    updatedAt: {
      type: Date,
    },
    createdAt: {
        type: Date,
        required: true,
    },
});

module.exports = mongoose.model("radiologyprocedurereport", RadiologyProcedureReportSchema);
