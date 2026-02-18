const mongoose = require("mongoose");

const radiologyauthoritydoctormsterschema = mongoose.Schema({
    doctor: {
        type: String,
        required: true,
    },
    heading_1: String,
    heading_2: String,
    heading_3: String,
    status: {
        type: String,
        required: true,
        enum: ["active", "inactive", "default", "deleted"],
        default: "active",
    },
    createdAt: {
        type: Date,
        required: true,
    },
});

module.exports = mongoose.model(
    "RadiologyAuthorityDoctorMaster",
    radiologyauthoritydoctormsterschema
);
