const express = require("express");
const {
createStockTransferVoucherAccept,
getAllStockTransferVoucherAccept
} = require("../controllers/StockTransferVoucherAcceptController");

const router = express.Router();
router.post("/stock-transfer-voucher-accept/create", createStockTransferVoucherAccept);
router.get("/stock-transfer-voucher-accept/list", getAllStockTransferVoucherAccept);


module.exports = router;
