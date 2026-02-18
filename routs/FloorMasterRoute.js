const express = require("express");
const {
  getAllFloorMaster,
  createFloorMaster,
  updateFloorMaster,
  deleteFloorMaster,
  getFloorMasterDropdown,
  cancelFloorMaster
} = require("../controllers/FloorMasterController");
const router = express.Router();

router.get("/floor/list", getAllFloorMaster);
router.post("/floor/create", createFloorMaster);
router.put("/floor/update/:id", updateFloorMaster);
router.delete("/floor/cancel/:id", cancelFloorMaster);
router.delete("/floor/delete/:id", deleteFloorMaster);
router.get("/floor/dropdown", getFloorMasterDropdown);

module.exports = router;
