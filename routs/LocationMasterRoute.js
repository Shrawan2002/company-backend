const express = require("express");
const {
  createLocation,
  getAllLocation,
  updateLocation,
  deleteLocation,
  getLocationDropdown,
  cancelLocation,
} = require("../controllers/LocationMasterController");

const router = express.Router();

router.post("/location-master/create", createLocation);
router.get("/location-master/list", getAllLocation);
router.put("/location-master/update/:id", updateLocation);
router.delete("/location-master/cancel/:id", cancelLocation);
router.delete("/location-master/delete/:id", deleteLocation);
router.get("/location-master/dropdown", getLocationDropdown);

module.exports = router;
