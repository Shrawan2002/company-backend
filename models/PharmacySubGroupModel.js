const mongoose = require('mongoose');

const pharmacySubGroupSchema = new mongoose.Schema({
    group_name: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'pharmacyproductgroup',
    },
    sub_group: {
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

module.exports = mongoose.model('pharmacysubgroup', pharmacySubGroupSchema);
