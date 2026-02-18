const PharmacySubGroup = require("../models/PharmacySubGroupModel");



exports.createSubGroup = async (req, res) => {
    try {
        const { group_name, sub_group, status } = req.body;

        const data = await PharmacySubGroup.create({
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

exports.getAllSubGroup = async (req, res) => {
    try {
        const data = await PharmacySubGroup.find({}, "-__v").populate('group_name')
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getSubGroupDropdown = async (req, res) => {
    try {
        const data = await PharmacySubGroup.find(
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

exports.updateSubGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, group_name, sub_group } = req.body;
        const updatedRecord = await PharmacySubGroup.findByIdAndUpdate(id, {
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

exports.cancelSubGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await PharmacySubGroup.findByIdAndUpdate(id, {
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


exports.deleteSubGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await PharmacySubGroup.findByIdAndUpdate(id, {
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
