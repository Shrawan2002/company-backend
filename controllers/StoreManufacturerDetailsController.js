const StoreManufacturer = require("../models/StoreManufacturerDetailsModel");


exports.createstoremanufacturer = async (req, res) => {
    try {
        const { manufacturer_name, } = req.body;
        const data = await StoreManufacturer.create({ manufacturer_name, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllStoreManufacturer = async (req, res) => {
    try {
        const data = await StoreManufacturer.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getStoreManufacturerDropdown = async (req, res) => {
    try {
        const data = await StoreManufacturer.find(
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

exports.updateStoreManufacturer = async (req, res) => {
    try {
        const { id } = req.params;
        const { manufacturer_name, status } = req.body;
        const updatedRecord = await StoreManufacturer.findByIdAndUpdate(id, { manufacturer_name, status: "active" });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, manufacturer_name, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelStoreManufacturer = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await StoreManufacturer.findByIdAndUpdate(id, {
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

exports.deleteStoreManufacturer = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await StoreManufacturer.findByIdAndUpdate(id, {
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
