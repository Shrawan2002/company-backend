const DiagnosisMaster = require("../models/RadiologyDiagnosisModel");



exports.createRadiologyDaignosis = async (req, res) => {
    try {
        const data = await DiagnosisMaster.create({
            ...req.body,
            createdAt: new Date(),
        });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllRadiologyDiagnosis = async (req, res) => {
    try {
        const data = await DiagnosisMaster.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getRadiologyDiagnosisDropdown = async (req, res) => {
    try {
        const data = await DiagnosisMaster.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};


exports.updateRadiolologyDiagnosis = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, diagnosis } = req.body;
        const updatedRecord = await DiagnosisMaster.findByIdAndUpdate(id, {
            diagnosis,
            status: "active",
        });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, diagnosis, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelRadiologyDiagnosis = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await DiagnosisMaster.findByIdAndUpdate(id, {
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

exports.deleteRadiologyDiagnosis = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await DiagnosisMaster.findByIdAndUpdate(id, {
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
