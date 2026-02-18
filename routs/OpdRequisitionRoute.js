const express = require("express");
const {
  createOpdRequisition,
  deleteOPDRequisition,
  updateOPDRequisition,
  cancelOPDRequisition,
  getAllOPDRequisition,
  getAllOPDRequisitionsSaved,
} = require("../controllers/OpdRequisitionController");
const router = express.Router();
router.post("/opd-requisition/create", createOpdRequisition);
router.get("/opd-requisition/list", getAllOPDRequisition);
router.get("/opd-requisition-saved/list", getAllOPDRequisitionsSaved);
router.delete("/opd-requisition/cancel/:id", cancelOPDRequisition);
router.delete("/opd-requisition/delete/:id", deleteOPDRequisition);
router.put("/opd-requisition/edit/:id", updateOPDRequisition);

module.exports = router;
