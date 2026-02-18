const express = require("express");
const {
  getExpiredItemsStock,
  getInventoryStatus,
  getTotalRevenue,
  getTotalPurchase,
  getTotalSales,
  getTotalSalesPayMode,
  expiredProducts,
  topSellingProducts,
  leastSellingProducts
} = require("../controllers/DashboardController");

const router = express.Router();

router.get("/total-expired-items", getExpiredItemsStock);
router.get("/total-stock-status", getInventoryStatus);
router.get("/total-revenue", getTotalRevenue);
router.get("/total-purchase", getTotalPurchase);
router.get("/total-sales", getTotalSales);
router.get("/total-sales-paymode", getTotalSalesPayMode);
router.get("/total-expired-products/list", expiredProducts);
router.get("/top-selling-product/list", topSellingProducts);
router.get("/least-selling-product/list", leastSellingProducts);

module.exports = router;
