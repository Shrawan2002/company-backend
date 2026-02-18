const express = require("express");

const {
  createStoreProductmaster,
  getAllStoreProductMaster,
  updateStoreProductMaster,
  deleteStoreProductMaster,
  getStoreProductMasterDropdown,
  cancelStoreProductMaster,
  bulkImportProducts
} = require("../controllers/StoreProductMasterController");
const multer = require('multer');
const router = express.Router();
const upload = multer();


router.post("/store-product-master/create", createStoreProductmaster);
router.get("/store-product-master/list", getAllStoreProductMaster);
router.get("/store-product-master/dropdown", getStoreProductMasterDropdown);
router.put("/store-product-master/update/:id", updateStoreProductMaster);
router.delete("/store-product-master/cancel/:id", cancelStoreProductMaster);
router.delete("/store-product-master/delete/:id", deleteStoreProductMaster);
router.post(
  "/store-product-master/addBulk",
  upload.single("file"),
  bulkImportProducts
);

module.exports = router;
