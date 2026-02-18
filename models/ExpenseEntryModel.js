const mongoose = require('mongoose');

const ExpenseEntrySchema = new mongoose.Schema({
    voucher_no: {
        type: String,
        required: true,
    },
    date:Date,
    expense_head:{
     type: mongoose.Schema.Types.ObjectId,
    ref: "expenseHeadMasters",
    required: true,
    },
    account:{
    type: mongoose.Schema.Types.ObjectId,
    ref: "AccountLedger",
    required: true,
    },
    pay_mode:String,
    remarks:String,
    rec_amt:Number,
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

module.exports = mongoose.model('expenseentries', ExpenseEntrySchema);
