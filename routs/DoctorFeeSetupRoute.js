const express = require("express");
const {
  getDoctorFeeSetupList,
  createDoctorFeeSetup,
  updateDoctorFeeSetup,
  deleteDoctorFeeSetup,
  getDoctorFeeSetupDropdown,
  cancelDoctorFeeSetup
} = require("../controllers/DoctorFeeSetupController");
const router = express.Router();

router.get("/doctor-fee-setup/list", getDoctorFeeSetupList);
router.post("/doctor-fee-setup/create", createDoctorFeeSetup);
router.put("/doctor-fee-setup/update/:id", updateDoctorFeeSetup);
router.delete("/doctor-fee-setup/cancel/:id", cancelDoctorFeeSetup);
router.delete("/doctor-fee-setup/delete/:id", deleteDoctorFeeSetup);
router.get("/doctor-fee-setup/dropdown", getDoctorFeeSetupDropdown);

module.exports = router;
