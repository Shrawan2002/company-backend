const express = require("express");
const {
  createVoucherSeriesSetup,
  getAllVoucherSeriesSetup,
  updateVocuherSeriesSetup,
  deleteVoucherSeriesSetup,
  VoucherSeriesSetupdropdown,
  cancelVoucherSeriesSetup,
} = require("../controllers/VoucherSeriesSetupController");

const router = express.Router();

router.post("/voucher-series-setup/create", createVoucherSeriesSetup);
router.get("/voucher-series-setup/list", getAllVoucherSeriesSetup);
router.put("/voucher-series-setup/update/:id", updateVocuherSeriesSetup);
router.delete("/voucher-series-setup/cancel/:id", cancelVoucherSeriesSetup);
router.delete("/voucher-series-setup/delete/:id", deleteVoucherSeriesSetup);
router.get("/voucher-series-setup/dropdown", VoucherSeriesSetupdropdown);

module.exports = router;
