const express = require("express");
const {
  createSpeciality,
  getAllSpeciality,
  updateSpeciality,
  deleteSpeciality,
  getSpecialityDropdown,
  cancelSpeciality,
} = require("../controllers/SpecialityController");

const router = express.Router();

router.post("/speciality-master/create", createSpeciality);
router.get("/speciality-master/list", getAllSpeciality);
router.put("/speciality-master/update/:id", updateSpeciality);
router.delete("/speciality-master/cancel/:id", cancelSpeciality);
router.delete("/speciality-master/delete/:id", deleteSpeciality);
router.get("/speciality-master/dropdown", getSpecialityDropdown);

module.exports = router;
