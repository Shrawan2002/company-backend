const express = require("express");
const {
  addStoreStockMaster,
  getAllStoreStockMaster,
  getStoreStockMasterDropdown,
  getStoreStockAddDetails,
  bulkImport,
  getTotalStoreStocks,
  getStoreStockMasterDetails
} = require("../controllers/StoreStockMasterController");

const multer = require("multer");

const upload = multer({ storage: multer.memoryStorage() }).single("file");

const router = express.Router();
router.post("/store-stock-master/create", addStoreStockMaster);
router.get("/store-stock-master/list", getAllStoreStockMaster);
router.get("/store-stock-master/dropdown", getStoreStockMasterDropdown);
router.get("/store-stock-master-details/dropdown", getStoreStockMasterDetails);
router.get("/store-stock-master/adddetail/dropdown", getStoreStockAddDetails);
router.get("/store-stock-master/total", getTotalStoreStocks);
router.post("/store-stock-master/bulk-import", upload, bulkImport);

module.exports = router;
