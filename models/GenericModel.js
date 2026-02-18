const mongoose = require('mongoose');

const genericSchema = new mongoose.Schema({
    generic_name: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        required: true,
        enum: ["active", "inactive", "deleted"],
        default: "active",
    },
    createdAt: {
        type: Date,
        required: true,
    },
});

module.exports = mongoose.model('pharmacygeneric', genericSchema);
