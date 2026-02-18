const express = require("express");
const {
  createMrdDiagnosis,
  getAllMrdDiagnosis,
  updatedMrdDiganosisMaster,
  deleteMrdDiagnosisMaster,
  getMrdDiagnosisDropdown,
  cancelMrdDiagnosis,
} = require("../controllers/MrdDiagnosisMasterController");

const router = express.Router();

router.post("/mrd-diagnosis/create", createMrdDiagnosis);
router.get("/mrd-diagnosis/list", getAllMrdDiagnosis);
router.put("/mrd-diagnosis/update/:id", updatedMrdDiganosisMaster);
router.delete("/mrd-diagnosis/cancel/:id", cancelMrdDiagnosis);
router.delete("/mrd-diagnosis/delete/:id", deleteMrdDiagnosisMaster);
router.get("/mrd-diagnosis/dropdown", getMrdDiagnosisDropdown);

module.exports = router;
