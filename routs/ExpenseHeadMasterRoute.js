const express = require("express");
const {
  createExpenseHeadMaster,
  getAllExpenseHeadMaster,
  updateExpenseHeadMaster,
  deleteExpenseHeadMaster,
  getExpenseHeadMasterDropdown,
  cancelExpenseHeadMaster,
} = require("../controllers/ExpenseHeadMasterController");

const router = express.Router();

router.post("/expense-head-master/create", createExpenseHeadMaster);
router.get("/expense-head-master/list", getAllExpenseHeadMaster);
router.put("/expense-head-master/update/:id", updateExpenseHeadMaster);
router.delete("/expense-head-master/cancel/:id", cancelExpenseHeadMaster);
router.delete("/expense-head-master/delete/:id", deleteExpenseHeadMaster);
router.get("/expense-head-master/dropdown", getExpenseHeadMasterDropdown);

module.exports = router;
