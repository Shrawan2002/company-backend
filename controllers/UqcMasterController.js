const UQCMaster = require("../models/UqcMasterModel");


exports.createUqc = async (req, res) => {
    try {
        const { code, description, type, status } = req.body;
        const data = await UQCMaster.create({
            code,
            description,
            type,
            status,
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

exports.getAllUqc = async (req, res) => {
    try {
        const data = await UQCMaster.find({}, "-__v")
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getUqcDropdown = async (req, res) => {
    try {
        const data = await UQCMaster.find(
            { status: { $nin: ["inactive", "deleted"] } },
            "-__v"
          );
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.updateUqc = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, code, description, type } = req.body;
        const updatedRecord = await UQCMaster.findByIdAndUpdate(id, {
            code,
            description,
            type,
            status: "active",
        });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, code, description, type, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};


exports.cancelUqc = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await UQCMaster.findByIdAndUpdate(id, {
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
exports.deleteUqc = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await UQCMaster.findByIdAndUpdate(id, {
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
