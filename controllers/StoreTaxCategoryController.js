const StoreTaxCategory = require("../models/StoreTaxCategoryModel");


exports.createTaxCategory = async (req, res) => {
    try {
        const { tax_category_name, status } = req.body;
        const data = await StoreTaxCategory.create({
            tax_category_name,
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

exports.getAllTaxCategory = async (req, res) => {
    try {
        const data = await StoreTaxCategory.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getTaxCategoryDropdown = async (req, res) => {
    try {
        const data = await StoreTaxCategory.find({ status: { $ne: "inactive" } }, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.updateTaxCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, tax_category_name } = req.body;
        const updatedRecord = await StoreTaxCategory.findByIdAndUpdate(id, {
            tax_category_name,
            status: "active",
        });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, tax_category_name, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelTaxCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await StoreTaxCategory.findByIdAndUpdate(id, {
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

exports.deleteTaxCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await StoreTaxCategory.findByIdAndUpdate(id, {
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
