const express = require("express");
const {
  createSubGroup,
  getAllDiagnosisSubGroup,
  updateSubGroup,
  deleteSubGroup,
  getSubGroupDropdown,
  cancelSubGroup,
} = require("../controllers/DiagnosisSubGroupController");

const router = express.Router();

router.post("/diagnosis-subgroup/create", createSubGroup);
router.get("/diagnosis-subgroup/list", getAllDiagnosisSubGroup);
router.put("/diagnosis-subgroup/update/:id", updateSubGroup);
router.delete("/diagnosis-subgroup/cancel/:id", cancelSubGroup);
router.delete("/diagnosis-subgroup/delete/:id", deleteSubGroup);
router.get("/diagnosis-subgroup/dropdown", getSubGroupDropdown);

module.exports = router;
