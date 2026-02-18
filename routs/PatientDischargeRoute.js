const express = require("express");
const {
  createpatientdischarge,
  updatepatientdischarge,
  deletepatientdischarge,
  getAllpatientdischarge,
  createpatientdischargeRequest,
  cancelpatientdischargeRequest
} = require("../controllers/PatientDischargeController");

const router = express.Router();

router.post("/patient-discharge/create", createpatientdischarge);
router.put("/patient-discharge/update/:id", updatepatientdischarge);
router.delete("/patient-discharge/delete/:id", deletepatientdischarge);
router.get("/patient-discharge/list", getAllpatientdischarge);
router.put("/patient-discharge/request/:ipd_no", createpatientdischargeRequest);
router.put("/patient-discharge/request-cancel/:ipd_no", cancelpatientdischargeRequest);


module.exports = router;
