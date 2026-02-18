const express = require("express");
const {
  createAccountGroup,
  getAllAccountGroup,
  updateAccountGroup,
  deleteAccountGroup,
  cancelAccountGroup,
  getAccountGroupDropdown,
} = require("../controllers/AccountGroupController");

const router = express.Router();

router.post("/account-group/create", createAccountGroup);
router.get("/account-group/list", getAllAccountGroup);
router.put("/account-group/update/:id", updateAccountGroup);
router.delete("/account-group/cancel/:id", cancelAccountGroup);
router.delete("/account-group/delete/:id", deleteAccountGroup);
router.get("/account-group/dropdown", getAccountGroupDropdown);

module.exports = router;
