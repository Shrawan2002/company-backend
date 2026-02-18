const express = require("express");
const {
    createTaxCategory,
    getAllTaxCategory,
    updateTaxCategory,
    cancelTaxCategory,
    deleteTaxCategory,
    getTaxCategoryDropdown,
} = require("../controllers/StoreTaxCategoryController");

const router = express.Router();

router.post("/store-tax-category-master/create", createTaxCategory);
router.get("/store-tax-category-master/list", getAllTaxCategory);
router.put("/store-tax-category-master/update/:id", updateTaxCategory);
router.delete("/store-tax-category-master/cancel/:id", cancelTaxCategory);
router.delete("/store-tax-category-master/delete/:id", deleteTaxCategory);
router.get("/store-tax-category-master/dropdown", getTaxCategoryDropdown);

module.exports = router;
