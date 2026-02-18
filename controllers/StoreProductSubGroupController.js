const StoreProductSubGroup = require("../models/StoreProductSubGroupModel");



exports.createStorProductSubGroup = async (req, res) => {
    try {
        const { group_name, sub_group, status } = req.body;

        const data = await StoreProductSubGroup.create({
            group_name,
            sub_group,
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

exports.getAllStoreProductSubGroup = async (req, res) => {
    try {
        const data = await StoreProductSubGroup.find({}, "-__v").populate('group_name')
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getStoreProductSubGroupDropdown = async (req, res) => {
    try {
        const data = await StoreProductSubGroup.find(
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

exports.updateStoreProductSubGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, group_name, sub_group } = req.body;
        const updatedRecord = await StoreProductSubGroup.findByIdAndUpdate(id, {
            group_name,
            sub_group,
            status: "active",
        });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, group_name, sub_group, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelStoreProductSubGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await StoreProductSubGroup.findByIdAndUpdate(id, {
            status: "inactive",
        });
        res.status(200).json({
            success: true,
            data: { ...deleteRecord, status: "inactive" },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};


exports.deleteStoreProductSubGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await StoreProductSubGroup.findByIdAndUpdate(id, {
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
