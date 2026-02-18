const mongoose = require('mongoose')

const roomTransferSchema = new mongoose.Schema({
    uhid: {
        type: String,
        required: true
    },
    patient_name: String,
    ipd_no: {
        type: String,
        required: true
    },
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department",
    },
    unit: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "departmentUnitMaster",
    },
    nur_station: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "nursingStationMaster",

    },
    ward: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "wardMaster",

    },
    room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "roomMaster",
    },

    bed_no: {
        type: String
    },
    pre_room: {
        type: Number
    },
    transfer_department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department",
    },
    transfer_unit: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "departmentUnitMaster",
    },
    transfer_nursing_station: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "nursingStationMaster",

    },
    transfer_ward: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "wardMaster",

    },
    transfer_room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "roomMaster",
    },
    transfer_bed_no: String,
    remarks: String,
    date: {
        type: Date
    },
    time: String,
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
    status: {
        type: String,
        required: true,
        enum: ["active", "inactive", "deleted"],
        default: "active",
    },

})

module.exports = mongoose.model("roomtransfer", roomTransferSchema)