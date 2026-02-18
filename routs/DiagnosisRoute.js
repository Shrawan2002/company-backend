const express = require("express");
const {
  creatediagnosis,
  getAlldiagnosis,
  updatediagnosis,
  deletediagnosis,
  getdiagnosisdropdown,
} = require("../controllers/DiagnosisController");

const router = express.Router();

router.post("/diagnosis/create", creatediagnosis);
router.get("/diagnosis/list", getAlldiagnosis);
router.put("/diagnosis/update/:id", updatediagnosis);
router.delete("/diagnosis/delete/:id", deletediagnosis);
router.get("/diagnosis/dropdown", getdiagnosisdropdown);

module.exports = router;
