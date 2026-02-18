const express = require("express");
const {
  createDoctorUnit,
  getAllDoctorUnits,
  updateDoctorUnit,
  deleteDoctorUnit,
  getDoctorUnitsDropdown,
  cancelDoctorUnit,
} = require("../controllers/DoctorUnitController");
const router = express.Router();

router.post("/doctor-unit/create", createDoctorUnit);
router.get("/doctor-unit/list", getAllDoctorUnits);
router.put("/doctor-unit/update/:id", updateDoctorUnit);
router.delete("/doctor-unit/cancel/:id", cancelDoctorUnit);
router.delete("/doctor-unit/delete/:id", deleteDoctorUnit);
router.get("/doctor-unit/dropdown", getDoctorUnitsDropdown);

module.exports = router;
