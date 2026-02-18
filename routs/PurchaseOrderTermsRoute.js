const express = require("express");
const {
  createPurchaseTerms,
  getAllPurchaseTerms,
  updatePurchaseTerms,
  deletePurchaseOrderTerms,
  getPurchaseTermsDropdown,
  cancelPurchaseTerms,
} = require("../controllers/PurchaseOrderTermsController");

const router = express.Router();

router.post("/purchase-order-term/create", createPurchaseTerms);
router.get("/purchase-order-term/list", getAllPurchaseTerms);
router.put("/purchase-order-term/update/:id", updatePurchaseTerms);
router.delete("/purchase-order-term/delete/:id", deletePurchaseOrderTerms);
router.delete("/purchase-order-term/cancel/:id", cancelPurchaseTerms);
router.get("/purchase-order-term/dropdown", getPurchaseTermsDropdown);

module.exports = router;
