const mongoose = require('mongoose');

const storeProductSubGroupSchema = new mongoose.Schema({
    group_name: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'storeproductgroups',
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

module.exports = mongoose.model('storesubgroups', storeProductSubGroupSchema);
