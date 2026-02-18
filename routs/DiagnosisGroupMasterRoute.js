const express = require("express");
const {
  createDianosisGroup,
  getAllDiagnosisGroup,
  updateDiagnosisGroup,
  deleteDiagnosisGroup,
  getDiagnosisGroupdropdown,
  cancelDiagnsosisGroup,
} = require("../controllers/DiagnosisGroupMasterController");

const router = express.Router();

router.post("/diagnosis-group/create", createDianosisGroup);
router.get("/diagnosis-group/list", getAllDiagnosisGroup);
router.put("/diagnosis-group/update/:id", updateDiagnosisGroup);
router.delete("/diagnosis-group/cancel/:id", cancelDiagnsosisGroup);
router.delete("/diagnosis-group/delete/:id", deleteDiagnosisGroup);
router.get("/diagnosis-group/dropdown", getDiagnosisGroupdropdown);

module.exports = router;
