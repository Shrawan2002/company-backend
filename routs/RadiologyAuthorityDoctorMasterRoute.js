const express = require("express");
const {
    createradiologyauthoritydoctormaster,
    getAllradioauthoritydoctormaster,
    updateradiologyauthoritydoctormaster,
    deleteRadiologyauthoritydoctormaster,
    cancelRadiologyauthoritydoctormaster,
    getAllradioauthoritydoctormasterDropdown
} = require("../controllers/RadiologyAuthorityDoctorMasterController");

const router = express.Router();

router.post("/radiology-authority-doctor/create", createradiologyauthoritydoctormaster);
router.get("/radiology-authority-doctor/list", getAllradioauthoritydoctormaster);
router.get("/radiology-authority-doctor/dropdown", getAllradioauthoritydoctormasterDropdown);
router.put("/radiology-authority-doctor/update/:id", updateradiologyauthoritydoctormaster);
router.delete(
    "/radiology-authority-doctor/delete/:id",
    deleteRadiologyauthoritydoctormaster
);
router.delete(
    "/radiology-authority-doctor/cancel/:id",
    cancelRadiologyauthoritydoctormaster
);

module.exports = router;
