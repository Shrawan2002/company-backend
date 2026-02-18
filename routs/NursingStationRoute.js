const express = require("express");
const {
  getAllNursingStationMaster,
  createNursingStationMaster,
  updateNursingStationMaster,
  deleteNursingStationMaster,
  getNursingStationMasterDropdown,
  cancelNursingStationMaster
} = require("../controllers/NursingStationMasterController");
const router = express.Router();

router.get("/nursing-station/list", getAllNursingStationMaster);
router.post("/nursing-station/create", createNursingStationMaster);
router.put("/nursing-station/update/:id", updateNursingStationMaster);
router.delete("/nursing-station/cancel/:id", cancelNursingStationMaster);
router.delete("/nursing-station/delete/:id", deleteNursingStationMaster);
router.get("/nursing-station/dropdown", getNursingStationMasterDropdown);

module.exports = router;
