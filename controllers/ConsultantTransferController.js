const ConsultantTransfer = require('../models/ConsultantTransferModel');
const IpdRegistration = require('../models/IndoorRegisterationModel');
const mongoose = require("mongoose");
const os = require('os'); 


exports.createConsultantTransfer = async (req, res) => {
    try {
        const { ipd_no, transfer_doctor, transfer_department } = req.body;
        const deviceName = os.hostname();  
        console.log("Request Body:", { ipd_no, transfer_doctor, transfer_department });
        const indoorRecord = await IpdRegistration.findOne({ ipd_no });
        if (!indoorRecord) {
            return res.status(404).json({ message: 'Record not found' });
        }
        console.log("Indoor Record Before Update:", indoorRecord);
        // Update the nested doctor and department fields with the provided ObjectId values
        indoorRecord.consultant_detail.doctor = transfer_doctor;
        indoorRecord.consultant_detail.department = transfer_department;
        // Save the updated record
        await indoorRecord.save();
        // Log the indoor record after updating
        console.log("Indoor Record After Update:", await IpdRegistration.findOne({ ipd_no }));
        // Optionally, create a new ConsultantDischarge record if needed
        await ConsultantTransfer.create({
            ...req.body,
            ipd_no,
            transfer_doctor,
            transfer_department,
            transfer_date: new Date(),// Assuming you might want to log the transfer date
            CreatedByDevice: deviceName,  
            createdAt: new Date(),
        });

        // Respond with success message
        res.status(200).json({ success: true, message: 'Consultant transfer completed successfully' });
    } catch (error) {
        // Handle errors
        console.error(error);
        res.status(500).json({ message: 'Server error', error });
    }
};

exports.getAllConsultantTransfer = async (req, res) => {
    try {
        const data = await ConsultantTransfer.find()
            .populate('transfer_doctor')
            .populate('transfer_department');
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to fetch Consultant Transfers list");
    }
};

exports.updateConsultantTransfer = async (req, res) => {
    try {
        const { id } = req.params;
        const  updatedByDevice = os.hostname();
        const { createdBy, organisation, CreatedByDevice, ...updateData } = req.body;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ID format",
            });
        }
        const consultantTransfer = await ConsultantTransfer.findByIdAndUpdate(
            id,
            {   ...updateData,
                status: "active",
                updatedAt : new Date(),
                updatedByDevice,
                 status: "active" },
            { new: true, runValidators: true }
        );

        if (!consultantTransfer) {
            return res.status(404).json({
                success: false,
                message: "Consultant Transfer not found",
            });
        }
        res.status(200).json({
            success: true,
            data: {consultantTransfer,status: "active" },
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Failed to update Consultant Transfer");
    }
};

exports.cancelConsultantTransfer = async (req, res) => {
    try {
        const { id } = req.params;
        const consultantTransfer =
            await ConsultantTransfer.findByIdAndUpdate(id, {
                status: "inactive",
            });
        res.status(200).json({
            success: true,
            data: { ...consultantTransfer.toJSON(), status: "inactive" },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to cancel Consultant Transfer");
    }
};

exports.deleteConsultantTransfer = async (req, res) => {
    try {
        const { id } = req.params;
        const consultantTransfer =
            await ConsultantTransfer.findByIdAndUpdate(id, {
                status: "deleted",
            });
        res.status(200).json({
            success: true,
            data: { ...consultantTransfer.toJSON(), status: "deleted" },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to delete Consultant Transfer");
    }
};