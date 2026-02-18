const express = require("express");
const {
  createAccountLedger,
  getAllAccountLegder,
  updateAccountLedger,
  deleteAccountLedger,
  getAccountLedgerDropdown,
  cancelAccountLedger,
} = require("../controllers/AccountLedgerController");

const router = express.Router();

router.post("/account-ledger/create", createAccountLedger);
router.get("/account-ledger/list", getAllAccountLegder);
router.put("/account-ledger/update/:id", updateAccountLedger);
router.delete("/account-ledger/cancel/:id", cancelAccountLedger);
router.delete("/account-ledger/delete/:id", deleteAccountLedger);
router.get("/account-ledger/dropdown", getAccountLedgerDropdown);

module.exports = router;
