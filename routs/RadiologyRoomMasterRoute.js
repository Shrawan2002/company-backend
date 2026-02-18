const express = require("express");
const {
    createRoomMaster,
    getRoomDropdown
} = require("../controllers/RadiologyRoomMasterController");

const router = express.Router();

router.post("/radiology-room-master/create", createRoomMaster);
router.get("/radiology-room-master/dropdown", getRoomDropdown);


module.exports = router;
