const express = require("express");
const {
  createPurchaseReturn,
  getAllPurchaseReturn,
  updatePurchaseReturn,
  deletePurchaseReturn,
  cancelPurchaseReturn,
} = require("../controllers/PurchaseReturnController");
const router = express.Router();
router.post("/purchase-return/create", createPurchaseReturn);
router.get("/purchase-return/list", getAllPurchaseReturn);
router.put("/purchase-return/update/:id", updatePurchaseReturn);
router.delete("/purchase-return/cancel/:id", cancelPurchaseReturn);
router.delete("/purchase-return/delete/:id", deletePurchaseReturn);
router.get("/purchase-retuen/dropdown", deletePurchaseReturn);
module.exports = router;
