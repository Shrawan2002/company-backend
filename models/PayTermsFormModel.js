const mongoose = require("mongoose");

const paytermsSchema = new mongoose.Schema({
    pay_term: {
        type: String,
        required: true,
    },
    no_of_days: {
        type: Number,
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

module.exports = mongoose.model("payterm", paytermsSchema);
