const PharmacyProductGroup = require("../models/PharmacyProductGroupModel");


exports.creategroup = async (req, res) => {
    try {
        const { group_name, status } = req.body;
        const data = await PharmacyProductGroup.create({ group_name, status, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllgroup = async (req, res) => {
    try {
        const data = await PharmacyProductGroup.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getGroupDropdown = async (req, res) => {
    try {
        const data = await PharmacyProductGroup.find(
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

exports.updateGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, group_name } = req.body;
        const updatedRecord = await PharmacyProductGroup.findByIdAndUpdate(id, { group_name, status: "active" });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, group_name, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};


exports.cancelgroup = async (req, res) => {
    try {
        const { id } = req.params;
        await PharmacyProductGroup.findByIdAndUpdate(id, { status: "inactive" });
        res
            .status(200)
            .json({ success: true, data: { _id: id, status: "inactive" } });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to Cancel Group");
    }
};

exports.deletegroup = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await PharmacyProductGroup.findByIdAndUpdate(id, {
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
