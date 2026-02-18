const express = require("express");
const {
  createEquipmentMaster,
  getAllEquipmentMaster,
  updateEquipmentMaster,
  deleteEquipmentMaster,
  getEquipmentDropdown,
  cancelEquipmentMaster,
} = require("../controllers/EquipmentMasterController");

const router = express.Router();

router.post("/equipment-master/create", createEquipmentMaster);
router.get("/equipment-master/list", getAllEquipmentMaster);
router.put("/equipment-master/update/:id", updateEquipmentMaster);
router.delete("/equipment-master/delete/:id", deleteEquipmentMaster);
router.delete("/equipment-master/cancel/:id", cancelEquipmentMaster);
router.get("/equipment-master/dropdown", getEquipmentDropdown);

module.exports = router;
