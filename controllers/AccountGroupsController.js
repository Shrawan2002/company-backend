const AccountGroups = require("../models/AccountGroupsModel");



exports.createAccountGroups = async (req, res) => {
    try {
        const { groupname, group_type, bspl, drcr, status } = req.body;
        const data = await AccountGroups.create({
            groupname,
            group_type,
            bspl,
            drcr,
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

exports.getAllAccountGroups = async (req, res) => {
    try {
        const data = await AccountGroups.find({}, "-__v")
            .populate('group_type')
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAccountGroupsDropdown = async (req, res) => {
    try {
        const data = await AccountGroups.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};


exports.updateAccountGroups = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, groupname, group_type, bspl, drcr } = req.body;
        const updatedRecord = await AccountGroups.findByIdAndUpdate(id, {
            groupname,
            group_type,
            bspl,
            drcr,
            status,
        });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, groupname, group_type, bspl, drcr, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelAccountGroups = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await AccountGroups.findByIdAndUpdate(id, {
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

exports.deleteAccountGroups = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await AccountGroups.findByIdAndUpdate(id, {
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
