const mongoose = require('mongoose');

const discountAuthoritySchema = new mongoose.Schema({
    discount_authority: {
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

module.exports = mongoose.model('DiscountAuthority', discountAuthoritySchema);
