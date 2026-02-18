const StorePurchaseUom = require("../models/StorePurchaseUomModel");


exports.createStorePurchaseUom = async (req, res) => {
    try {
        const { unit_name, uqc_name, status } = req.body;
        const data = await StorePurchaseUom.create({
            unit_name,
            uqc_name,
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

exports.getAllStorePurchaseUom = async (req, res) => {
    try {
        const data = await StorePurchaseUom.find({}, "-__v").populate('uqc_name')
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getStorePurchaseUomDropdown = async (req, res) => {
    try {
        const data = await StorePurchaseUom.find(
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

exports.updateStorePurchaseUom = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, uqc_name, unit_name } = req.body;

        const updatedRecord = await StorePurchaseUom.findByIdAndUpdate(id, {
            unit_name,
            uqc_name,
            status: "active",
        });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, unit_name, uqc_name, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelStorePurchaseUom = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await StorePurchaseUom.findByIdAndUpdate(id, {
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


exports.deleteStorePurchaseUom = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await StorePurchaseUom.findByIdAndUpdate(id, {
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
