const express = require("express");
const {
    createRoomCleaningStatus,
} = require("../controllers/RoomCleaningStatusController");
const router = express.Router();

router.post("/room-master-cleaning-status/create", createRoomCleaningStatus);


module.exports = router;
