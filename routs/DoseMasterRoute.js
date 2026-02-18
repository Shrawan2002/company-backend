const express = require("express");
const {
  getAllDose,
  createDose,
  updateDose,
  deleteDose,
  getDoseDropdown,
  cancelDose,
} = require("../controllers/DoseMasterController");
const router = express.Router();
router.get("/dose-master/list", getAllDose);
router.post("/dose-master/create", createDose);
router.put("/dose-master/update/:id", updateDose);
router.delete("/dose-master/cancel/:id", cancelDose);
router.delete("/dose-master/delete/:id", deleteDose);
router.get("/dose-master/dropdown", getDoseDropdown);

module.exports = router;
