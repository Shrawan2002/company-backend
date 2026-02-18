// models/TubeType.js
const mongoose = require('mongoose');

const tubeTypeSchema = new mongoose.Schema({
    tube_code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    color: {
        type: String,
        required: true
    },
    additive: {
        type: String,
        required: true
    },
    typical_volume_ml: {
        type: Number,
        required: true,
        min: 0.1
    },
    draw_order: {
        type: Number,
        required: true,
        min: 1
    },
    status: {
        type: String,
        enum: ["active", "default", "inactive"],
        default: "active",
        required: true,
    },
}, {
    timestamps: true
});

// Indexes
tubeTypeSchema.index({ tube_code: 1 });
tubeTypeSchema.index({ is_active: 1 });

module.exports = mongoose.model('listubetype', tubeTypeSchema);