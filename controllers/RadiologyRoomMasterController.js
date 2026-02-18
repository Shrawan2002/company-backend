const RoomMasterModel = require("../models/RadiologyRoomMasterModel");


exports.createRoomMaster = async (req, res) => {
    try {
        const data = await RoomMasterModel.create({
            ...req.body,
            status: "active",
            createdAt: new Date(),
        });
        res.status(200).json({ success: true, data });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to created Room Master");
    }
};


exports.getRoomDropdown = async (req, res) => {
    try {
        const room = await RoomMasterModel.find(
            { status: { $ne: "inactive" } },
        );
        res.status(200).json({
            success: true,
            data: room,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to fetch room dropdown");
    }
};



