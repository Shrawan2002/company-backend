const mongoose = require('mongoose');

const accountGroupsSchema = new mongoose.Schema({
    groupname: {
        type: String,
        required: true,
        unique: true,
    },
    group_type: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'accountgroup',
    },
    bspl: String,
    drcr: String,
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

module.exports = mongoose.model('accountgroupLedger', accountGroupsSchema);
