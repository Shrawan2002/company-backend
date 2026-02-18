const express = require("express");
const {
  createRegionMaster,
  getAllRegionMaster,
  updateRegion,
  deleteRegion,
  getRegionDropdown,
  cancelRegion,
} = require("../controllers/RegionMasterController");

const router = express.Router();

router.post("/region-master/create", createRegionMaster);
router.get("/region-master/list", getAllRegionMaster);
router.put("/region-master/update/:id", updateRegion);
router.delete("/region-master/delete/:id", deleteRegion);
router.delete("/region-master/cancel/:id", cancelRegion);
router.get("/region-master/dropdown", getRegionDropdown);

module.exports = router;
