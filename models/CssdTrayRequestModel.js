const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
    {
        tray_name: {
            type: String,
            required: false,
        },
        quantity: {
            type: Number
        },
        id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "TrayAssemeble",
        }
    },
    { _id: false }
);

const TrayRequestSchema = new mongoose.Schema({
    ipd_no: String,
    date: {
        type: Date
    },
    time: String,
    uhid: String,
    req_no: Number,
    items: [itemSchema],
    authorize: {
        type: Boolean,
        default: false
    },
    status: {
        type: String,
        enum: ["active", "inactive", "deleted"],
        required: true,
        default: "active",
    },
    createdAt: {
        type: Date,
        required: true,
    },
});

module.exports = mongoose.model("trayRequest", TrayRequestSchema);
