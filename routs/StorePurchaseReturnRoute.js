const express = require("express");
const {
  createStorePurchaseReturn,
  getAllStorePurchaseReturn,
  updateStorePurchaseReturn,
  deleteStorePurchaseReturn,
  cancelStorePurchaseReturn,
  StorePurchaseReturndropdown,
} = require("../controllers/StorePurchaseReturnController");
const router = express.Router();
router.post("/store-purchase-return/create", createStorePurchaseReturn);
router.get("/store-purchase-return/list", getAllStorePurchaseReturn);
router.put("/store-purchase-return/update/:id", updateStorePurchaseReturn);
router.delete("/store-purchase-return/cancel/:id", cancelStorePurchaseReturn);
router.delete("/store-purchase-return/delete/:id", deleteStorePurchaseReturn);
router.get("/store-purchase-retuen/dropdown", StorePurchaseReturndropdown);
module.exports = router;
