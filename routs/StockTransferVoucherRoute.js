const express = require("express");
const {
createStockTransferVoucher,
getAllStockTransferVoucher,
getAllStockTransferVoucherNotApproved,
ApproveStockTransferVoucher,
updateStockTransferVoucher
} = require("../controllers/StockTransferVoucherController");

const router = express.Router();
router.post("/stock-transfer-voucher/create", createStockTransferVoucher);
router.post("/stock-transfer-voucher/approve", ApproveStockTransferVoucher);
router.get("/stock-transfer-voucher/list", getAllStockTransferVoucher);
router.put("/stock-transfer-voucher/update/:id", updateStockTransferVoucher);
router.get("/stock-transfer-voucher-not-approved/list", getAllStockTransferVoucherNotApproved);

module.exports = router;
