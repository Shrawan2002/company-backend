const mongoose = require("mongoose");

const dischargemodeSchema = new mongoose.Schema({
    discharge_mode_name: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        required: true,
        enum: ["active", "default", "inactive", "deleted"],
        default: "active",
    },
    createdAt: {
        type: Date,
        required: true,
    },
});

module.exports = mongoose.model("dischargemode", dischargemodeSchema);
