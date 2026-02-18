const mongoose = require('mongoose');

const warehouseSchema = new mongoose.Schema({
    warehouse_type: {
        type: String,
        required: true,
    },
    warehouse_name: {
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

module.exports = mongoose.model('pharmacywarehouse', warehouseSchema);
