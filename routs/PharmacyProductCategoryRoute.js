const express = require("express");
const {
    createProductCategory,
    getAllProductCategory,
    updateProductCategory,
    getProductCategoryDropdown,
    cancelProductCategory,
    deleteProductCategory
} = require("../controllers/PharmacyProductCategoryController");

const router = express.Router();

router.post("/product-category/create", createProductCategory);
router.get("/product-category/list", getAllProductCategory);
router.put("/product-category/update/:id", updateProductCategory);
router.delete("/product-category/cancel/:id", cancelProductCategory);
router.delete("/product-category/delete/:id", deleteProductCategory);
router.get("/product-category/dropdown", getProductCategoryDropdown);

module.exports = router;
