const express = require("express");
const multer = require("multer");
const {
  getAllDoctors,
  createDoctor,
  updatedDoctor,
  deleteDoctor,
  getDoctorsDropdown,
  bulkImport,
  cancelDoctor,
  getDoctorsurgeonDropdown,
} = require("../controllers/DoctorController");
const router = express.Router();
const upload = multer();

router.get("/doctor/list", getAllDoctors);
router.post("/doctor/create", createDoctor);
router.post("/doctor/addDoctorBulk", upload.single("file"), bulkImport);
router.put("/doctor/update/:id", updatedDoctor);
router.delete("/doctor/cancel/:id", cancelDoctor);
router.delete("/doctor/delete/:id", deleteDoctor);
router.get("/doctor/dropdown", getDoctorsDropdown);
router.get("/doctor-surgeon/dropdown", getDoctorsurgeonDropdown);


module.exports = router;
