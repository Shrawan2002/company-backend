const express = require("express");
const {
  createlabauthoritydoctormaster,
  getAlllabauthoritydoctormaster,
  updatelabauthoritydoctormaster,
  deletelabauthoritydoctormaster,
  cancellabauthoritydoctormaster,
  getAlllabauthoritydoctormasterDropdown
} = require("../controllers/LabAuhtorityDoctorMasterController");
const upload = require("../middleware/multer");

const router = express.Router();

router.post("/lab-authority-doctor/create", upload.single("signature"), createlabauthoritydoctormaster);
router.get("/lab-authority-doctor/list",  getAlllabauthoritydoctormaster);
router.get("/lab-authority-doctor/dropdown",  getAlllabauthoritydoctormasterDropdown);
router.put("/lab-authority-doctor/update/:id", upload.single("signature"), updatelabauthoritydoctormaster);
router.delete(
  "/lab-authority-doctor/delete/:id", 
  deletelabauthoritydoctormaster
);
router.delete(
  "/lab-authority-doctor/cancel/:id",
  cancellabauthoritydoctormaster
);

module.exports = router;
