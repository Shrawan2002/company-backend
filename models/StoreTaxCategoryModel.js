const mongoose = require('mongoose');

const storetaxCategorySchema = new mongoose.Schema({
    tax_category_name: {
        type: String,
        required: true,
        unique: true,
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

module.exports = mongoose.model('storetaxcategories', storetaxCategorySchema);
