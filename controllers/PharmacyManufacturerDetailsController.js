const Manufacturer = require("../models/PharmacyManufacturerDetailsModel");


exports.createmanufacturer = async (req, res) => {
    try {
        const { manufacturer_name, } = req.body;
        const data = await Manufacturer.create({ manufacturer_name, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllManufacturer = async (req, res) => {
    try {
        const data = await Manufacturer.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getManufacturerDropdown = async (req, res) => {
    try {
        const data = await Manufacturer.find(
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

exports.updateManufacturer = async (req, res) => {
    try {
        const { id } = req.params;
        const { manufacturer_name, status } = req.body;
        const updatedRecord = await Manufacturer.findByIdAndUpdate(id, { manufacturer_name, status: "active" });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, manufacturer_name, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelManufacturer = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await Manufacturer.findByIdAndUpdate(id, {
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

exports.deleteManufacturer = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await Manufacturer.findByIdAndUpdate(id, {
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
