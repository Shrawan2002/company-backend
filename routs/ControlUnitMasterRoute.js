const express = require("express");
const {
  createControlUnit,
  getAllControlUnit,
  updateControlUnit,
  deleteControlUnit,
  getAllControlUnitDropdown,
  cancelControlUnit
} = require("../controllers/ControlUnitMasterController");

const router = express.Router();

router.post("/control-unit/create", createControlUnit);
router.get("/control-unit/list", getAllControlUnit);
router.put("/control-unit/update/:id", updateControlUnit);
router.delete("/control-unit/cancel/:id", cancelControlUnit);
router.delete("/control-unit/delete/:id", deleteControlUnit);
router.get("/control-unit/dropdown", getAllControlUnitDropdown);

module.exports = router;
