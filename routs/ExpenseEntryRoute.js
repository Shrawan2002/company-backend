const express = require("express");
const {
  createExpenseEntry,
  getAllExpenseEntryMaster,
  updateExpenseEntryMaster,
  deleteExpenseEntryMaster,
  cancelExpenseHeadMaster,
} = require("../controllers/ExpenseEntryController");

const router = express.Router();

router.post("/expense-entry/create", createExpenseEntry);
router.get("/expense-entry/list", getAllExpenseEntryMaster);
router.put("/expense-entry/update/:id", updateExpenseEntryMaster);
router.delete("/expense-entry/delete/:id", deleteExpenseEntryMaster);
router.delete("/expense-entry/cancel/:id", cancelExpenseHeadMaster);


module.exports = router;
