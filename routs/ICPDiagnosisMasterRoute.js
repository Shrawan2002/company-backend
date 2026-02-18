const express = require("express");
const {
  createICPDiagnosis,
  getAllICPDiagnosis,
  updatedICPDiganosisMaster,
  deleteICPDiagnosisMaster,
  getICPDiagnosisDropdown,
  cancelICPDiagnosis,
} = require("../controllers/ICPDiagnosisMasterController");

const router = express.Router();

router.post("/icp-diagnosis/create", createICPDiagnosis);
router.get("/icp-diagnosis/list", getAllICPDiagnosis);
router.put("/icp-diagnosis/update/:id", updatedICPDiganosisMaster);
router.delete("/icp-diagnosis/cancel/:id", cancelICPDiagnosis);
router.delete("/icp-diagnosis/delete/:id", deleteICPDiagnosisMaster);
router.get("/icp-diagnosis/dropdown", getICPDiagnosisDropdown);

module.exports = router;
