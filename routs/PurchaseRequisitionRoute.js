const express = require("express");
const {
  createPurchaseRequisition,
  getAllPurchaseRequisition,
  updatePurchaseRequisition,
  deletePurchaseRequisition,
  cancelPurchaseRequisition,
} = require("../controllers/PurchaseRequisitionController");
const router = express.Router();
router.post("/purchase-requisition/create", createPurchaseRequisition);
router.get("/purchase-requisition/list", getAllPurchaseRequisition);
router.put("/purchase-requisition/update/:id", updatePurchaseRequisition);
router.delete("/purchase-requisition/delete/:id", deletePurchaseRequisition);
router.delete("/purchase-requisition/cancel/:id", cancelPurchaseRequisition);



module.exports = router;
