const express = require("express");
const {
  createStockAdjustment,
  getAllStockAdjustment,
  updateStockAdjustment,
  cancelStockAdjustment,
  deleteStockAdjustment,
  authoriseStockAdjustment
} = require("../controllers/StockAdjustmentController");

const router = express.Router();

router.post("/stock-adjustment/create", createStockAdjustment);
router.get("/stock-adjustment/list", getAllStockAdjustment);
router.put("/stock-adjustment/update/:id", updateStockAdjustment);
router.delete("/stock-adjustment/cancel/:id", cancelStockAdjustment);
router.delete("/stock-adjustment/delete/:id", deleteStockAdjustment);
router.put("/stock-adjustment/authorise/:id", authoriseStockAdjustment);



module.exports = router;
