const express = require("express");
const {
  createIpdRequisition,
  getAllIpdRequisition,
  deleteIPDRequisition,
  updateIPDRequisition,
  cancelIPDRequisition,
} = require("../controllers/IpdRequisitionController");
const router = express.Router();
router.post("/ipd-requisition/create", createIpdRequisition);
router.get("/ipd-requisition/list", getAllIpdRequisition);
router.delete("/ipd-requisition/cancel/:id", cancelIPDRequisition);
router.delete("/ipd-requisition/delete/:id", deleteIPDRequisition);
router.put("/ipd-requisition/edit/:id", updateIPDRequisition);

module.exports = router;
