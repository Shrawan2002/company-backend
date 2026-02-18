const express = require("express");
const {
  createPatientReceiptVoucher,
  updatePatientReceiptVoucher,
  deletePatientReceiptVoucher,
  getAllPatientReceiptVoucher,
  getTotalPatientBalance
} = require("../controllers/InvPatientReceiptVoucherController");
const router = express.Router();

router.post("/patient-receipt-voucher/create", createPatientReceiptVoucher);
router.put("/patient-receipt-voucher/update/:id", updatePatientReceiptVoucher);
router.delete(
  "/patient-receipt-voucher/delete/:id",
  deletePatientReceiptVoucher
);
router.get("/patient-receipt-voucher/list", getAllPatientReceiptVoucher);
router.get("/patient-pending/balance/:uhid", getTotalPatientBalance);


module.exports = router;
