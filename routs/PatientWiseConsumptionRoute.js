const express = require("express");
const {
  createPatientWiseConsumption,
  getAllPatientWiseConsumption,
  updatePatientWiseConsumption
} = require("../controllers/PatientWiseConsumptionController");

const router = express.Router();

router.post("/patient-wise-consumption/create", createPatientWiseConsumption);
router.get("/patient-wise-consumption/list", getAllPatientWiseConsumption);
router.put("/patient-wise-consumption/update/:id", updatePatientWiseConsumption);


module.exports = router;
