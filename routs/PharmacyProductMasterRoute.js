const express = require("express");
const multer = require("multer");
const {
  createProductmaster,
  getAllProductMaster,
  updateProductMaster,
  deleteProductMaster,
  getProductMasterDropdown,
  bulkImportProducts,
  cancelProductMaster,
  getProductMasterDetailedDropdown
} = require("../controllers/PharmacyProductMasterController");

const router = express.Router();
const upload = multer();

router.post("/product-master/create", createProductmaster);
router.get("/product-master/list", getAllProductMaster);
router.get("/product-master-detailed/dropdown", getProductMasterDetailedDropdown);
router.get("/product-master/dropdown", getProductMasterDropdown);
router.put("/product-master/update/:id", updateProductMaster);
router.delete("/product-master/cancel/:id", cancelProductMaster);
router.delete("/product-master/delete/:id", deleteProductMaster);
router.post(
  "/product-master/addBulk",
  upload.single("file"),
  bulkImportProducts
);

module.exports = router;
