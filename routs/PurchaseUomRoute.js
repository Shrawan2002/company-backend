const express = require("express");
const {
    createPurchaseUom,
    getAllPurchaseUom,
    updatePurchaseUom,
    deletePurchaseUom,
    getPurchaseUomDropdown,
    cancelPurchaseUom,
} = require("../controllers/PurchaseUomController");

const router = express.Router();

router.post("/purchase-uom/create", createPurchaseUom);
router.get("/purchase-uom/list", getAllPurchaseUom);
router.put("/purchase-uom/update/:id", updatePurchaseUom);
router.delete("/purchase-uom/cancel/:id", cancelPurchaseUom);
router.delete("/purchase-uom/delete/:id", deletePurchaseUom);
router.get("/purchase-uom/dropdown", getPurchaseUomDropdown);

module.exports = router;
