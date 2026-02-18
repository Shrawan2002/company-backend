const express = require("express");
const {
    createTaxCategory,
    getAllTaxCategory,
    updateTaxCategory,
    cancelTaxCategory,
    deleteTaxCategory,
    getTaxCategoryDropdown,
} = require("../controllers/TaxCategoryController");

const router = express.Router();

router.post("/tax-category-master/create", createTaxCategory);
router.get("/tax-category-master/list", getAllTaxCategory);
router.put("/tax-category-master/update/:id", updateTaxCategory);
router.delete("/tax-category-master/cancel/:id", cancelTaxCategory);
router.delete("/tax-category-master/delete/:id", deleteTaxCategory);
router.get("/tax-category-master/dropdown", getTaxCategoryDropdown);

module.exports = router;
