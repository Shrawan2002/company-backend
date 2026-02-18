const RoomModel = require('../models/RoomMasterModel')


exports.createRoomCleaningStatus = async (req, res) => {
    try {
        const { room_id, bed_no } = req.body;
        console.log("ROOM ID:", room_id);
        console.log("BED NO:", bed_no);
        const room = await RoomModel.findOne({
            _id: room_id,
            "beds.bed_no": bed_no
        });
        if (room) {
            console.log("Room found:", room);
            const result = await RoomModel.updateOne(
                {
                    _id: room_id,
                    "beds.bed_no": bed_no
                },
                {
                    $set: {
                        "beds.$.occupy_status": "F"
                    }
                }
            );
            console.log("Update result:", result);
            if (result.modifiedCount > 0) {
                return res.status(200).json({ success: true, message: "Bed status updated successfully" });
            } else {
                return res.status(400).json({ success: false, message: "Failed to update bed status or bed is already free" });
            }
        }
        res.status(400).json({ success: false, message: "Room or bed not found" });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to update room cleaning status");
    }
};
