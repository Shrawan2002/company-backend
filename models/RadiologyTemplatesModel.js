const mongoose = require("mongoose");

const RadiologyTemplatesMasterSchema = new mongoose.Schema({
    service: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "ServiceMaster",
    },
    description: {
        type: String
    },
    editorContent: String,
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

module.exports = mongoose.model("radiologytemplatemaster", RadiologyTemplatesMasterSchema);
