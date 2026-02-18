const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
    {
        room_no: {
            type: String,
            required: true,
        },
    },
    { _id: false }
);

const radiologyRoomMasterSchema = new mongoose.Schema({
    subgroup: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "SubGroup",
        required: true,
    },
    rooms: [roomSchema],
    status: {
        type: String,
        enum: ["active", "inactive", "deleted"],
        required: true,
        default: "active",
    },
    createdAt: {
        type: Date,
        required: true,
    },
});

module.exports = mongoose.model("radiologyroomMaster", radiologyRoomMasterSchema);
