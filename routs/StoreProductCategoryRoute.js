const express = require("express");
const {
    createStoreProductCategory,
    getAllStoreProductCategory,
    updateStoreProductCategory,
    getStoreProductCategoryDropdown,
    cancelStoreProductCategory,
    deleteStoreProductCategory
} = require("../controllers/StoreProductCategoryController");

const router = express.Router();

router.post("/store-product-category/create", createStoreProductCategory);
router.get("/store-product-category/list", getAllStoreProductCategory);
router.put("/store-product-category/update/:id", updateStoreProductCategory);
router.delete("/store-product-category/cancel/:id", cancelStoreProductCategory);
router.delete("/store-product-category/delete/:id", deleteStoreProductCategory);
router.get("/store-product-category/dropdown", getStoreProductCategoryDropdown);

module.exports = router;
