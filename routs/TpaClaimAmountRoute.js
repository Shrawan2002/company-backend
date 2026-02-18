const express = require("express");
const {
  createTpaClaimAmount,
  getAllTpaClaimAmount,
  updateTpaClaimAmount,
  deleteTpaClaimAmount,
  cancelTpaClaimAmount,
  TpaClaimAmountStatusReportPrint
} = require("../controllers/tpaClaimAmountController");
const router = express.Router();


router.post("/tpa-claim-amount/create", createTpaClaimAmount);
router.get("/tpa-claim-amount/list", getAllTpaClaimAmount);
router.put("/tpa-claim-amount/update/:id", updateTpaClaimAmount);
router.delete("/tpa-claim-amount/delete",deleteTpaClaimAmount);
router.delete("/tpa-claim-amount/cancel",cancelTpaClaimAmount);
router.get(
  "/print/hospital/tpa/tpa-claim-amount-status-report",
  TpaClaimAmountStatusReportPrint
);


module.exports = router;
