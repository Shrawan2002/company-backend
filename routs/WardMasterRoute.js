const express = require("express");
const {
  getAllWardMaster,
  createWardMaster,
  updateWardMaster,
  deleteWardMaster,
  getWardMasterDropdown,
  cancelWardMaster,
} = require("../controllers/WardMasterController");
const router = express.Router();

router.get("/ward/list", getAllWardMaster);
router.post("/ward/create", createWardMaster);
router.put("/ward/update/:id", updateWardMaster);
router.delete("/ward/cancel/:id", cancelWardMaster);
router.delete("/ward/delete/:id", deleteWardMaster);
router.get("/ward/dropdown", getWardMasterDropdown);

module.exports = router;
