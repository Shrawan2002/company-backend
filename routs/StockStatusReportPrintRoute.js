const express = require("express");
const {
  getMulipleTotalProductStock,
  getMulipleTotalProductStockByGroup,
  getMulipleTotalProductStockBySubGroup,
  getMulipleTotalProductStockByCategory,
  getMulipleTotalProductStockBySalt,
} = require("../controllers/StockStatusReportPrintController");

const router = express.Router();
router.get(
  "/print/hospital/inventory/stock-status",
  getMulipleTotalProductStock
);

router.get(
  "/print/hospital/inventory/stock-status/group",
  getMulipleTotalProductStockByGroup
);

router.get(
  "/print/hospital/inventory/stock-status/subgroup",
  getMulipleTotalProductStockBySubGroup
)

router.get(
  "/print/hospital/inventory/stock-status/category",
  getMulipleTotalProductStockByCategory
)

router.get(
  "/print/hospital/inventory/stock-status/salt",
  getMulipleTotalProductStockBySalt
)

module.exports = router; 

