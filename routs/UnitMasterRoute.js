const express = require("express");
const {
  getAllunit,
  createunit,
  updateunit,
  deleteUnit,
  getUnitdropdown,
  cancelUnit
} = require("../controllers/UnitMasterController");
const router = express.Router();

router.get("/unit/list", getAllunit);
router.post("/unit/create", createunit);
router.put("/unit/update/:id", updateunit);
router.delete("/unit/cancel/:id", cancelUnit);
router.delete("/unit/delete/:id", deleteUnit);
router.get("/unit/dropdown", getUnitdropdown);

module.exports = router;
