const express = require("express");
const {
  createIvfHistory,
  getIvfPatientDetail,
  getAllPatientHistory,
  updateIvfPatientHistory,
  cancelIvfPatientHistory,
  deleteIvfPatientHistory,
  getPatientHistoryPrint,
  getIvfPatientDetailPrint
} = require("../controllers/IvfPatientHistoryController");

const router = express.Router();
router.post("/ivf-patient-history/create", createIvfHistory);
router.get("/print/hospital/labour-room/ivf-examination",getPatientHistoryPrint);
router.get("/print/hospital/labour-room/ivf-examination/progress-report",getIvfPatientDetailPrint);
router.get("/ivf-patient-history/detail/:uhid", getIvfPatientDetail);
router.get("/ivf-patient-history/all", getAllPatientHistory);
router.put("/ivf-patient-history/update/:id", updateIvfPatientHistory);
router.delete("/ivf-patient-history/cancel/:id", cancelIvfPatientHistory);
router.delete("/ivf-patient-history/delete/:id", deleteIvfPatientHistory);

module.exports = router;
