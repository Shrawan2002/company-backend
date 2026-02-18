const express = require("express");
const {
  createDoctorMapping,
  getDoctorMappingList,
  updateDoctorMapping,
  getDoctorMappingDropdown
} = require("../controllers/UserWiseDoctorMappingController");

const router = express.Router();

router.post("/user-wise-doctor-mapping/create", createDoctorMapping);
router.get("/user-wise-doctor-mapping/list", getDoctorMappingList);
router.put("/user-wise-doctor-mapping/update/:id", updateDoctorMapping);
router.get("/user-wise-doctor-mapping/dropdown", getDoctorMappingDropdown);


module.exports = router;
