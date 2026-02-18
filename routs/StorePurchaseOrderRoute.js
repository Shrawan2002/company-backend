const express = require("express");
const {
  createStorePurchaseOrder,
  getAllStorePurchaseOrder,
  updateStorePurchaseOrder,
  deleteStorePurchaseOrder,
  cancelStorePurchaseOrder,
  getAllStoreGrncntSearchDetails,
  getStorePurchaseOrderPrint,
} = require("../controllers/StorePurchaseOrderController");
const router = express.Router();
router.post("/store-purchase-order/create", createStorePurchaseOrder);
router.get("/store-purchase-order/list", getAllStorePurchaseOrder);
router.put("/store-purchase-order/update/:id", updateStorePurchaseOrder);
router.delete("/store-purchase-order/delete/:id", deleteStorePurchaseOrder);
router.delete("/store-purchase-order/cancel/:id", cancelStorePurchaseOrder);
router.get("/store-cnt-grn-details/list", getAllStoreGrncntSearchDetails);
router.get("/print/hospital/store-management/purchase-order", getStorePurchaseOrderPrint);


module.exports = router;
