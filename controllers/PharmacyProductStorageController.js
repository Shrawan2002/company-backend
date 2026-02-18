const PharmacyProductStorage = require("../models/PharmacyProductStorageModel");


exports.createStorage = async (req, res) => {
    try {
        const { storage_name, status } = req.body;
        const data = await PharmacyProductStorage.create({ storage_name, status, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllStorage = async (req, res) => {
    try {
        const data = await PharmacyProductStorage.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getStorageDropdown = async (req, res) => {
    try {
        const data = await PharmacyProductStorage.find({});
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.updateStorage = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, storage_name } = req.body;
        const updatedRecord = await PharmacyProductStorage.findByIdAndUpdate(id, { storage_name, status: "active" });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, storage_name, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelStorage = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await PharmacyProductStorage.findByIdAndUpdate(id, {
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


exports.deleteStorage = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await PharmacyProductStorage.findByIdAndUpdate(id, {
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
