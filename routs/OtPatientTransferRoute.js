const express = require("express");
const {
  createOTPatientTransfer,
} = require("../controllers/OtPatientTransferController");
const router = express.Router();
router.post("/ot-patient-transfer/create", createOTPatientTransfer);


module.exports = router;
