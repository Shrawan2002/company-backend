const StoreProductGroup = require("../models/StoreProductGroupModel");


exports.createstoregroup = async (req, res) => {
    try {
        const { group_name, status } = req.body;
        const data = await StoreProductGroup.create({ group_name, status, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllstoregroup = async (req, res) => {
    try {
        const data = await StoreProductGroup.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getStoreGroupDropdown = async (req, res) => {
    try {
        const data = await StoreProductGroup.find(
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

exports.updateStoreGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, group_name } = req.body;
        const updatedRecord = await StoreProductGroup.findByIdAndUpdate(id, { group_name, status: "active" });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, group_name, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};


exports.cancelstoregroup = async (req, res) => {
    try {
        const { id } = req.params;
        await StoreProductGroup.findByIdAndUpdate(id, { status: "inactive" });
        res
            .status(200)
            .json({ success: true, data: { _id: id, status: "inactive" } });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to Cancel Group");
    }
};

exports.deletestoregroup = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await StoreProductGroup.findByIdAndUpdate(id, {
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
