const express = require("express");
const {
    createStorePurchaseUom,
    getAllStorePurchaseUom,
    updateStorePurchaseUom,
    deleteStorePurchaseUom,
    getStorePurchaseUomDropdown,
    cancelStorePurchaseUom,
} = require("../controllers/StorePurchaseUomController");

const router = express.Router();

router.post("/store-purchase-uom/create", createStorePurchaseUom);
router.get("/store-purchase-uom/list", getAllStorePurchaseUom);
router.put("/store-purchase-uom/update/:id", updateStorePurchaseUom);
router.delete("/store-purchase-uom/cancel/:id", cancelStorePurchaseUom);
router.delete("/store-purchase-uom/delete/:id", deleteStorePurchaseUom);
router.get("/store-purchase-uom/dropdown", getStorePurchaseUomDropdown);

module.exports = router;
