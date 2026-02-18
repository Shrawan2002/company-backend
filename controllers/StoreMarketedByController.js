const StoreMarketedBy = require("../models/StoreMarketedByModel");


exports.createStoreMarktedBy = async (req, res) => {
    try {
        const { company_name, status } = req.body;
        const data = await StoreMarketedBy.create({ company_name, status, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllStoreMarketedBy = async (req, res) => {
    try {
        const data = await StoreMarketedBy.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getStoreMarketedByDropdown = async (req, res) => {
    try {
        const data = await StoreMarketedBy.find(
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

exports.updateStoreMarketedBy = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, company_name } = req.body;
        const updatedRecord = await StoreMarketedBy.findByIdAndUpdate(id, { company_name, status: "active" });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, company_name, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelStoreMarketedBy = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await StoreMarketedBy.findByIdAndUpdate(id, {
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

exports.deleteStoreMarketedBy = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await StoreMarketedBy.findByIdAndUpdate(id, {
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
