const PharmacyMarketedBy = require("../models/PharmacyMarketedByModel");


exports.createMarktedBy = async (req, res) => {
    try {
        const { company_name, status } = req.body;
        const data = await PharmacyMarketedBy.create({ company_name, status, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllMarketedBy = async (req, res) => {
    try {
        const data = await PharmacyMarketedBy.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getMarketedByDropdown = async (req, res) => {
    try {
        const data = await PharmacyMarketedBy.find({});
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.updateMarketedBy = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, company_name } = req.body;
        const updatedRecord = await PharmacyMarketedBy.findByIdAndUpdate(id, { company_name, status: "active" });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, company_name, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelMarketedBy = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await PharmacyMarketedBy.findByIdAndUpdate(id, {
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

exports.deleteMarketedBy = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await PharmacyMarketedBy.findByIdAndUpdate(id, {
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
