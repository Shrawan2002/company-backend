const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
    {
        quantity: { type: String },
        name: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PharmacyProductMaster",
            required: true
        },
    },
    { _id: false }
);

const trayAssembleSchema = mongoose.Schema({
    tray_name: {
        type: String,
        required: true,
    },
    items: [itemSchema],
    status: {
        type: String,
        enum: ["active", "default", "inactive"],
        default: "active",
        required: true,
    },
    createdAt: {
        type: Date,
        required: true,
    },
});

module.exports = mongoose.model("TrayAssemeble", trayAssembleSchema);
