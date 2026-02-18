const express = require("express");
const {
  createEquipmentType,
  getAllEquipmentType,
  updateEquipmentType,
  deleteEquipmentType,
  getEquipmentDropdown,
  cancelEquipmentType,
} = require("../controllers/EquipmentTypeController");

const router = express.Router();

router.post("/equipment-type/create", createEquipmentType);
router.get("/equipment-type/list", getAllEquipmentType);
router.put("/equipment-type/update/:id", updateEquipmentType);
router.delete("/equipment-type/delete/:id", deleteEquipmentType);
router.delete("/equipment-type/cancel/:id", cancelEquipmentType);
router.get("/equipment-type/dropdown", getEquipmentDropdown);

module.exports = router;
