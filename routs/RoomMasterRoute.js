const express = require("express");
const {
  createRoomMaster,
  getAllRoomMaster,
  updateRoomMaster,
  deleteRoomMaster,
  getRoomMasterDropdown,
  cancelRoomMaster,
  getBedStatusPercentage
} = require("../controllers/RoomMasterController");
const router = express.Router();

router.post("/room-master/create", createRoomMaster);
router.get("/room-master/list", getAllRoomMaster);
router.get("/bed-status-percent/list", getBedStatusPercentage);
router.put("/room-master/update/:id", updateRoomMaster);
router.delete("/room-master/cancel/:id", cancelRoomMaster);
router.delete("/room-master/delete/:id", deleteRoomMaster);
router.get("/room-master/dropdown", getRoomMasterDropdown);

module.exports = router;
