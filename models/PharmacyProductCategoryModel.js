const mongoose = require("mongoose");

const productCategorySchema = new mongoose.Schema({
    category_name: {
        type: String,
        required: true,
    },
    short_name: {
        type: String,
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

module.exports = mongoose.model("productcategory", productCategorySchema);
