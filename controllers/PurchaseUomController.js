const PurchaseUom = require("../models/PurchaseUomModel");


exports.createPurchaseUom = async (req, res) => {
    try {
        const { unit_name, uqc_name, status } = req.body;
        const data = await PurchaseUom.create({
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

exports.getAllPurchaseUom = async (req, res) => {
    try {
        const data = await PurchaseUom.find({}, "-__v").populate('uqc_name')
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getPurchaseUomDropdown = async (req, res) => {
    try {
        const data = await PurchaseUom.find(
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

exports.updatePurchaseUom = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, uqc_name, unit_name } = req.body;

        const updatedRecord = await PurchaseUom.findByIdAndUpdate(id, {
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

exports.cancelPurchaseUom = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await PurchaseUom.findByIdAndUpdate(id, {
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


exports.deletePurchaseUom = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await PurchaseUom.findByIdAndUpdate(id, {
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
