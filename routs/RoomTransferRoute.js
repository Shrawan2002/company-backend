const express = require("express");
const {
    createRoomTransfer,
    getAllRoomTransfer,
    updateRoomTransfer,
    deleteRoomTransfer,
    cancelRoomTransfer

} = require("../controllers/RoomTransferController");
const router = express.Router();

router.post("/room-transfer/create", createRoomTransfer);
router.get("/room-transfer/list", getAllRoomTransfer);
router.put("/room-transfer/update/:id", updateRoomTransfer);
router.delete("/room-transfer/cancel/:id", cancelRoomTransfer);
router.delete("/room-transfer/delete/:id", deleteRoomTransfer);


module.exports = router;
