const mongoose = require('mongoose');

const storepurchaseuomSchema = new mongoose.Schema({
    unit_name: {
        type: String,
        required: true,
    },
    uqc_name: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'storeuqcmaster',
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

module.exports = mongoose.model('storepurchaseuom', storepurchaseuomSchema);
