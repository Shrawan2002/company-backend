const mongoose = require('mongoose')

const consultantTransfer = new mongoose.Schema({
    uhid: {
        type: String,
        required: true
    },
    ipd_no: {
        type: String,
        required: true
    },
    old_doctor: {
        type: String,
        required: true
    },
    old_department: {
        type: String,
        required: true
    },
    transfer_doctor: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "Doctor",
    },
    transfer_department: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "Department",
    },
    remarks: String,
    transfer_date: {
        type: Date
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
})

module.exports = mongoose.model("consultantTransfer", consultantTransfer)