const express = require("express");
const {
    createRadiologyDaignosis,
    getAllRadiologyDiagnosis,
    updateRadiolologyDiagnosis,
    deleteRadiologyDiagnosis,
    cancelRadiologyDiagnosis,
    getRadiologyDiagnosisDropdown,
} = require("../controllers/RadiologyDiagnosisMasterController");

const router = express.Router();

router.post("/radiology-diagnosis-master/create", createRadiologyDaignosis);
router.get("/radiology-diagnosis-master/list", getAllRadiologyDiagnosis);
router.put("/radiology-diagnosis-master/update/:id", updateRadiolologyDiagnosis);
router.delete("/radiology-diagnosis-master/cancel/:id", cancelRadiologyDiagnosis);
router.delete("/radiology-diagnosis-master/delete/:id", deleteRadiologyDiagnosis);
router.get("/radiology-diagnosis-master/dropdown", getRadiologyDiagnosisDropdown);

module.exports = router;
