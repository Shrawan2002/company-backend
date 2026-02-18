const express = require("express");
const router = express.Router();

const {
  createLicenceRegistration,
  getAllLicenceRegistrations,
  getLicenceRegistrationById,
  updateLicenceRegistration,
  deleteLicenceRegistration
} = require("../controllers/LicenceRegistrationController");


router.post("/licence-registration", createLicenceRegistration);
router.get("/all-licence-registrations", getAllLicenceRegistrations);
router.get("/licence-registration/:id", getLicenceRegistrationById);
router.put("/licence-registration/:id", updateLicenceRegistration);
router.delete("/licence-registration/:id", deleteLicenceRegistration);

module.exports = router;
