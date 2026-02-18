const express = require("express");
const {
  getAllReceiptVouchers,
  createReceiptVoucher,
  updateReceiptVoucher,
  deleteReceiptVoucher,
  getAllRecieptVoucherPrint,
} = require("../controllers/ReceiptVoucherController");
const router = express.Router();

router.get("/receipt-voucher/list", getAllReceiptVouchers);
router.post("/receipt-voucher/create", createReceiptVoucher);
router.put("/receipt-voucher/update/:id", updateReceiptVoucher);
router.delete("/receipt-voucher/delete/:id", deleteReceiptVoucher);
router.get("/print/hospital/inpatient-management/indoor-billing-management/receipt-voucher", getAllRecieptVoucherPrint);

module.exports = router;
