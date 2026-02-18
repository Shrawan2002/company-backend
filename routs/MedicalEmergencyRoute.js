const express = require("express");
const {
  createMedicalEmergency,
  getAllMedicalEmergency,
  updateMedicalEmergency,
  deleteMedicalEmergency,
  getMedicalEmergencyDropdown,
} = require("../controllers/MedicalEmergencyController");

const router = express.Router();

router.post("/emergency-master/create", createMedicalEmergency);
router.get("/emergency-master/list", getAllMedicalEmergency);
router.put("/emergency-master/update/:id", updateMedicalEmergency);
router.delete("/emergency-master/delete/:id", deleteMedicalEmergency);
router.get("/emergency-master/dropdown", getMedicalEmergencyDropdown);

module.exports = router;
