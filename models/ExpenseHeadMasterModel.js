const mongoose = require("mongoose");

const ExpenseHeadMasterSchema = new mongoose.Schema({
    expense_head: {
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

module.exports = mongoose.model("expenseHeadMasters", ExpenseHeadMasterSchema);
