const mongoose = require('mongoose');

const accountGroupSchema = new mongoose.Schema({
    groupname: {
        type: String,
        required: true,
        unique: true,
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

module.exports = mongoose.model('accountgroup', accountGroupSchema);
