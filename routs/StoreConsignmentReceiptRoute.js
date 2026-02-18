const express = require("express");
const {
  createStoreConsignmentReceipt,
  getAllStoreConsignmentReceipt,
  updateStoreConsignmentReceipt,
  deleteStoreConsignmentReceipt,
  cancelStoreConsignmentReceipt,
  StoreConsignmentdropdown,
  StoreConsignmentUnAuthorisedropdown,
} = require("../controllers/StoreConsignmentReceiptController");

const router = express.Router();

router.post("/store-consignment-receipt/create", createStoreConsignmentReceipt);
router.get("/store-consignment-receipt/list", getAllStoreConsignmentReceipt);
router.put(
  "/store-consignment-receipt/update/:id",
  updateStoreConsignmentReceipt
);
router.delete(
  "/store-consignment-receipt/delete/:id",
  deleteStoreConsignmentReceipt
);
router.delete(
  "/store-consignment-receipt/cancel/:id",
  cancelStoreConsignmentReceipt
);
router.get("/store-consignment-receipt/dropdown", StoreConsignmentdropdown);
router.get(
  "/store-consignment-receipt-unauthorise/dropdown",
  StoreConsignmentUnAuthorisedropdown
);

module.exports = router;
