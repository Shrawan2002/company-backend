const express = require("express");
const {
  createPurchaseOrder,
  getAllPurchaseOrder,
  updatePurchaseOrder,
  deletePurchaseOrder,
  cancelPurchaseOrder,
  getAllGrncntSearchDetails,
  getAllPurchaseOrderDropdownAccordingtoSupplier,
  getAllPurchaseOrderDropdownAccordingtoOrderno
} = require("../controllers/PurchaseOrderController");
const router = express.Router();
router.post("/purchase-order/create", createPurchaseOrder);
router.get("/purchase-order/list", getAllPurchaseOrder);
router.put("/purchase-order/update/:id", updatePurchaseOrder);
router.delete("/purchase-order/delete/:id", deletePurchaseOrder);
router.delete("/purchase-order/cancel/:id", cancelPurchaseOrder);
router.get("/cnt-grn-details/list", getAllGrncntSearchDetails);
router.get("/purchase-order-supplier/drodpown", getAllPurchaseOrderDropdownAccordingtoSupplier);
router.get("/purchase-order-order-no/drodpown", getAllPurchaseOrderDropdownAccordingtoOrderno);


module.exports = router;
