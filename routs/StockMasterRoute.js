const express = require("express");
const {
  addStockMaster,
  getAllStockMaster,
  getStockMasterDropdown,
  getStockAddDetails,
  getTotalStocks,
  bulkImport,
  getStockMasterDetails,
  getTotalProductStock,
  updateBulkStock,
  getSuppilerWiseStock,
  getAllConsignmentSupplierWiseStocks,
  getAllconsignments,
  getSuppilerWiseStockGrn,
  getAllGrnSupplierWiseStocks,
  getAllGrns,
  getNearestExpiryProduct,
  createOrUpdateStockMaster,
  getProductConsumption,
  getMulipleTotalProductStock,
  getMulipleTotalProductStockByGroup,
  getMulipleTotalProductStockBySubGroup,
  getMulipleTotalProductStockByCategory,
  getMulipleTotalProductStockBySalt,
  getMultiProductTotalStocks
} = require("../controllers/StockMasterController");


const {
  getAllStockList
} = require("../controllers/PharmacyProductStockManegment");
 
const multer = require("multer");

const upload = multer({ storage: multer.memoryStorage() }).single("file");

const router = express.Router();
router.post("/stock-master/create", addStockMaster);
router.post("/stock-master-against-consignment/create",createOrUpdateStockMaster);
router.get("/stock-master/list", getAllStockMaster);
router.get("/stock-master/dropdown", getStockMasterDropdown);
router.get("/stock-master-supplier/dropdown", getSuppilerWiseStock);
router.get("/stock-master-supplier-grn/dropdown", getSuppilerWiseStockGrn);
router.get("/stock-master-details/dropdown", getStockMasterDetails);
router.get("/stock-master/adddetail/dropdown", getStockAddDetails);

router.get("/stock-master/total", getTotalStocks);
router.get("/stock-master-multi-product/total", getMultiProductTotalStocks);
router.get("/stock-master-product/total", getTotalProductStock);
router.get("/stock-master-consignments/total", getAllConsignmentSupplierWiseStocks);
router.get("/stock-master-grn/total", getAllGrnSupplierWiseStocks);
router.post("/stock-master/bulk-import", upload, bulkImport);
router.get("/stock-master-management/list",getAllStockList );
router.put("/stock-master-management/update",updateBulkStock );
router.get("/stock-master-all-consignment/dropdown", getAllconsignments);
router.get("/stock-master-all-grn/dropdown", getAllGrns);
router.get("/stock-master-nearest-exp-date/product", getNearestExpiryProduct);
router.get("/stock-master-product/consumption", getProductConsumption);
router.get("/stock-master-multiple-product", getMulipleTotalProductStock);
router.get("/stock-master-multiple-product-group", getMulipleTotalProductStockByGroup);
router.get("/stock-master-multiple-product-subgroup", getMulipleTotalProductStockBySubGroup);
router.get("/stock-master-multiple-product-category", getMulipleTotalProductStockByCategory);
router.get("/stock-master-multiple-product-salt", getMulipleTotalProductStockBySalt);



module.exports = router; 

