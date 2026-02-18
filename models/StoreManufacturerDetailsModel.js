const mongoose = require("mongoose");

const storemanufacturerDetailsSchema = new mongoose.Schema({
    manufacturer_name: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ["active", "inactive", "deleted"],
        required: true,
        default: "active",
    },
    createdAt: {
        type: Date,
        required: true,
    },
});

module.exports = mongoose.model("storemanufacturers", storemanufacturerDetailsSchema);
