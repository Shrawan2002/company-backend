const RoomTransfer = require('../models/RoomTransferModel');
const IpdRegistration = require('../models/IndoorRegisterationModel');
const Room = require('../models/RoomMasterModel');
const os = require('os');

exports.createRoomTransfer = async (req, res) => {
    try {
        const {
            ipd_no,
            room,
            bed_no,
            ward,
            transfer_room,
            transfer_bed_no,
            transfer_unit,
            transfer_ward,
            patient_name,
            createdBy,
            remarks
        } = req.body;
        const indoorRecord = await IpdRegistration.findOne({ ipd_no });
        const deviceName = os.hostname(); 
        if (!indoorRecord) {
            return res.status(404).json({ message: 'IPD record not found' });
        }
        const oldRoomId = indoorRecord.consultant_detail.room;
        const oldBedNo = indoorRecord.consultant_detail.bed_no;
        indoorRecord.consultant_detail.room = transfer_room;
        indoorRecord.consultant_detail.bed_no = transfer_bed_no;
        await indoorRecord.save();
        if (oldRoomId && oldBedNo) {
            await Room.findOneAndUpdate(
                { _id: oldRoomId, "beds.bed_no": oldBedNo },
                { $set: { "beds.$.occupy_status": "F" } }
            );
        }
        await Room.findOneAndUpdate(
            { _id: transfer_room, "beds.bed_no": transfer_bed_no },
            { $set: { "beds.$.occupy_status": "B" } }
        );
        await RoomTransfer.create({
            uhid: indoorRecord.uhid,
            ipd_no,
            patient_name,
            department: indoorRecord.consultant_detail.department,
            unit: transfer_unit,
            nur_station: indoorRecord.nur_station,
            ward: indoorRecord.consultant_detail.ward,
            room,
            ward,
            bed_no,
            transfer_department: indoorRecord.consultant_detail.department,
            transfer_unit,
            transfer_nursing_station: indoorRecord.nur_station,
            transfer_ward,
            transfer_room,
            transfer_bed_no,
            remarks,
            createdBy,
            date: new Date(),
            time: new Date().toLocaleTimeString(),
            status: "active",
            CreatedByDevice: deviceName,  
            createdAt: new Date(),
        });

        res.status(200).json({ success: true, message: 'Room transfer completed successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error });
    }
};


exports.getAllRoomTransfer = async (req, res) => {
    try {
        const { name } = req.query;
        const condition = {};
        if (name) {
            const regex = { $regex: name, $options: "i" };
            condition["$or"] = [{ uhid: regex }, 
              { ipd_no: regex },
              { 'patient_name': regex }
            ];
          }
        let query =  RoomTransfer.find(condition)
        query = query.sort({ createdAt: -1 });
        if (!name) {
          query = query.limit(10);
        }
        const data = await query
            .populate('department')
            .populate('unit')
            .populate('nur_station')
            .populate('ward')
            .populate('room')
            .populate('transfer_department')
            .populate('transfer_unit')
            .populate('transfer_nursing_station')
            .populate('transfer_ward')
            .populate('transfer_room')
            res.status(200).json({
            success: true,
            data:data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};


exports.updateRoomTransfer = async (req, res) => {
    try {
        const { id } = req.params;
        const  updatedByDevice = os.hostname();
        const {
            ipd_no,
            room,
            bed_no,
            ward,
            transfer_room,
            transfer_bed_no,
            transfer_unit,
            transfer_ward,
            remarks
        } = req.body;

        // Find the existing RoomTransfer document
        const roomTransferRecord = await RoomTransfer.findById(id);
        if (!roomTransferRecord) {
            return res.status(404).json({ message: 'Room transfer record not found' });
        }

        // Find the IPD record based on ipd_no
        const indoorRecord = await IpdRegistration.findOne({ ipd_no });
        if (!indoorRecord) {
            return res.status(404).json({ message: 'IPD record not found' });
        }

        const oldRoomId = indoorRecord.consultant_detail.room;
        const oldBedNo = indoorRecord.consultant_detail.bed_no;

        // Update the IPD record with the new room and bed details
        indoorRecord.consultant_detail.room = transfer_room;
        indoorRecord.consultant_detail.bed_no = transfer_bed_no;
        await indoorRecord.save();

        // Update the previous room's bed occupy status to "F" if it was occupied
        if (oldRoomId && oldBedNo) {
            await Room.findOneAndUpdate(
                { _id: oldRoomId, "beds.bed_no": oldBedNo },
                { $set: { "beds.$.occupy_status": "F" } }
            );
        }

        // Set the new room's bed occupy status to "B"
        await Room.findOneAndUpdate(
            { _id: transfer_room, "beds.bed_no": transfer_bed_no },
            { $set: { "beds.$.occupy_status": "B" } }
        );

        // Update the RoomTransfer document with new data and set status to "active"
        const updatedRoomTransfer = await RoomTransfer.findByIdAndUpdate(
            id,
            {
                uhid: indoorRecord.uhid,
                ipd_no,
                department: indoorRecord.consultant_detail.department,
                unit: transfer_unit,
                nur_station: indoorRecord.nur_station,
                ward: indoorRecord.consultant_detail.ward,
                room,
                ward,
                bed_no,
                transfer_department: indoorRecord.consultant_detail.department,
                transfer_unit,
                transfer_nursing_station: indoorRecord.nur_station,
                transfer_ward,
                transfer_room,
                transfer_bed_no,
                remarks,
                date: new Date(),
                time: new Date().toLocaleTimeString(),
                status: "active",
                updatedByDevice
            },
            { new: true }
        );

        res.status(200).json({
            success: true,
            message: 'Room transfer updated successfully',
            data: updatedRoomTransfer,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error });
    }
};

exports.cancelRoomTransfer = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await RoomTransfer.findByIdAndUpdate(id, {
            status: "inactive",
        });
        res.status(200).json({
            success: true,
            data: { ...cancelRecord, status: "inactive" },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.deleteRoomTransfer = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await RoomTransfer.findByIdAndUpdate(id, {
            status: "deleted",
        });
        res.status(200).json({
            success: true,
            data: { ...deleteRecord, status: "deleted" },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};