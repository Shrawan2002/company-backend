const mongoose = require("mongoose");

const storeProductGroupSchema = new mongoose.Schema({
    group_name: {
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

module.exports = mongoose.model("storeproductgroups", storeProductGroupSchema);
