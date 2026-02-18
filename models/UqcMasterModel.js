const mongoose = require('mongoose');

const uqcSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        required: true,
    },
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

module.exports = mongoose.model('uqcmaster', uqcSchema);
