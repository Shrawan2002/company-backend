const StoreUQCMaster = require("../models/StoreUqcMasterModel");


exports.createStoreUqc = async (req, res) => {
    try {
        const { code, description, type, status } = req.body;
        const data = await StoreUQCMaster.create({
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

exports.getAllStoreUqc = async (req, res) => {
    try {
        const data = await StoreUQCMaster.find({}, "-__v")
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getStoreUqcDropdown = async (req, res) => {
    try {
        const data = await StoreUQCMaster.find(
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

exports.updateStoreUqc = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, code, description, type } = req.body;
        const updatedRecord = await StoreUQCMaster.findByIdAndUpdate(id, {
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


exports.cancelStoreUqc = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await StoreUQCMaster.findByIdAndUpdate(id, {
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
exports.deleteStoreUqc = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await StoreUQCMaster.findByIdAndUpdate(id, {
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
