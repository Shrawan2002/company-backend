const express = require("express");
const {
  createConsignmentReceipt,
  getAllConsignmentReceipt,
  updateConsignmentReceipt,
  deleteConsignmentReceipt,
  cancelConsignmentReceipt,
  Consignmentdropdown,
  getConsignmentAddDetails,
  getConsignmentAddDetailsflat,
  getAllConsignmentReceiptNoteSearchDetails,
  ConsignmentdropdownUnAuthorise,
  getSupplierConsignmentReceipt
} = require("../controllers/ConsignmentReceiptController");

const router = express.Router();

router.post("/consignment-receipt/create", createConsignmentReceipt);
router.get("/consignment-receipt/list", getAllConsignmentReceipt);
router.get("/consignment-receipt-supplier/list", getSupplierConsignmentReceipt);
router.put("/consignment-receipt/update/:id", updateConsignmentReceipt);
router.delete("/consignment-receipt/delete/:id", deleteConsignmentReceipt);
router.delete("/consignment-receipt/cancel/:id", cancelConsignmentReceipt);
router.get("/consignment-receipt/dropdown", Consignmentdropdown);
router.get(
  "/consignment-receipt-unauthorise/dropdown",
  ConsignmentdropdownUnAuthorise
);
router.get(
  "/consignment-receipt-add-details/dropdown",
  getConsignmentAddDetails
);
router.get(
  "/consignment-details/list",
  getAllConsignmentReceiptNoteSearchDetails
);

module.exports = router;
