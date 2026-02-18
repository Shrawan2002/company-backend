const express = require("express");
const {
  getMulipleTotalProductStock,
  getMulipleTotalProductStockByGroup,
  getMulipleTotalProductStockBySubGroup,
  getMulipleTotalProductStockByCategory,
  getMulipleTotalProductStockBySalt,
} = require("../controllers/ProductLedgerPrintController");

const router = express.Router();
router.get(
  "/print/hospital/inventory/product-ledger",
  getMulipleTotalProductStock
);

router.get(
  "/print/hospital/inventory/product-ledger/group",
  getMulipleTotalProductStockByGroup
);

router.get(
  "/print/hospital/inventory/product-ledger/subgroup",
  getMulipleTotalProductStockBySubGroup
)

router.get(
  "/print/hospital/inventory/product-ledger/category",
  getMulipleTotalProductStockByCategory
)

router.get(
  "/print/hospital/inventory/product-ledger/salt",
  getMulipleTotalProductStockBySalt
)

module.exports = router; 

