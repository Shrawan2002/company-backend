const express = require("express");
const {
  createWarehouseStockTransferRequest,
  getAllWarehouseStockTransferRequest,
  updateWarehouseStockTransfer,
  deleteWarehouseStockTransfer,
  cancelWarehouseStockTransferRequest,
  WarehouseStockTransferdropdown,
  getRequestedWarehouseStockTransferRequest,
  WarehouseStockTransferdropdownUnauthorise,
  AuthoriseWarehouseStockTransferRequest
} = require("../controllers/WarehouseStockTransferRequestController");

const router = express.Router();
router.post(
  "/warehouse-stock-request/create",
  createWarehouseStockTransferRequest
);
router.get(
  "/warehouse-stock-request/list",
  getAllWarehouseStockTransferRequest
);
router.get(
  "/requested-warehouse-stock-request/list",
  getRequestedWarehouseStockTransferRequest
);
router.put("/warehouse-stock-request/update/:id", updateWarehouseStockTransfer);
router.put("/warehouse-stock-request/authorise/:id", AuthoriseWarehouseStockTransferRequest);
router.delete(
  "/warehouse-stock-request/delete/:id",
  deleteWarehouseStockTransfer
);
router.delete(
  "/warehouse-stock-request/cancel/:id",
  cancelWarehouseStockTransferRequest
);
router.get("/warehouse-stock-request/dropdown", WarehouseStockTransferdropdown);
router.get("/warehouse-stock-request-unauthorise/dropdown", WarehouseStockTransferdropdownUnauthorise);

module.exports = router;
