const express = require("express");
const {
  getAllPaymentRefundVoucher,
  createPaymentRefundVoucher,
  updatePaymentRefundVoucher,
  deletePaymentRefundVoucher,
} = require("../controllers/PaymentRefundVoucherController");
const router = express.Router();

router.get("/payment-refund-voucher/list", getAllPaymentRefundVoucher);
router.post("/payment-refund-voucher/create", createPaymentRefundVoucher);
router.put("/payment-refund-voucher/update/:id", updatePaymentRefundVoucher);
router.delete("/payment-refund-voucher/delete/:id", deletePaymentRefundVoucher);

module.exports = router;
