const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
    {
        report_type: {
            type: String,
            default: "acknowledged"
        },
        service: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ServiceMaster"
          },
        quantity: {
            type: String,
        },
        rate: {
            type: Number,
        },
        amount: {
            type: Number,
        },
        disc_amt: {
            type: Number,
        },
        room_no: {
            type: Number,
        },

    },
    { _id: false }
);

const ServiceAcknowledgeSchema = new mongoose.Schema({
    doc_no: {
        type: Number,
    },
    date: {
        type: Date
    },
    ipd: String,
    opd: String,
    bill_no: String,
    uhid: String,
    ipd_no: String,
    patient_name: String,
    gender:String,
    age:Number,
    sponsor:{
    type: mongoose.Schema.Types.ObjectId,
    ref: "sponsor",
    },
    serviceBilling: String,
    consultant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Doctor",
    },
    procedure_report:{
       type:Boolean,
       default:false
    },
    services: [serviceSchema],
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

module.exports = mongoose.model("radiologyserviceacknowledge", ServiceAcknowledgeSchema);
