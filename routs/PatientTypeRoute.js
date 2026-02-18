const express = require("express");
const {
  createpatienttype,
  getAllPatientTypes,
  updatePatientType,
  deletePatientType,
  getPatientTypesDropdown,
} = require("../controllers/PatientTypeController");

const router = express.Router();

router.post("/patient-type/create", createpatienttype);
router.get("/patient-type/list", getAllPatientTypes);
router.put("/patient-type/update/:id", updatePatientType);
router.delete("/patient-type/delete/:id", deletePatientType);
router.get("/patient-type/dropdown", getPatientTypesDropdown);

module.exports = router;
