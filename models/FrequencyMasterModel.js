const mongoose = require("mongoose");

const frequencySchema = new mongoose.Schema({
    frequency: {
        type: String,
        required: true,
        unique: true,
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

module.exports = mongoose.model("frequency", frequencySchema);
