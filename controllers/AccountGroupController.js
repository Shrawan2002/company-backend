const AccountGroup = require("../models/AccountGroupModel");

const checkDefaultType = async (recordId = null) => {
    const condition = { status: "default" };
    if (recordId) {
        condition._id = { $ne: recordId };
    }
    const defaultRecord = await AccountGroup.findOne(condition);
    if (defaultRecord) {
        throw new Error("Default record already present");
    }
};

exports.createAccountGroup = async (req, res) => {
    try {
        const { groupname, type, status } = req.body;
        if (status === "default") {
            await checkDefaultType();
        }
        const data = await AccountGroup.create({
            groupname,
            type,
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

exports.getAllAccountGroup = async (req, res) => {
    try {
        const data = await AccountGroup.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAccountGroupDropdown = async (req, res) => {
    try {
        const data = await AccountGroup.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};


exports.updateAccountGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, groupname, type } = req.body;
        if (status === "default") {
            await checkDefaultType(id);
        }
        const updatedRecord = await AccountGroup.findByIdAndUpdate(id, {
            groupname,
            type,
            status,
        });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, groupname, type, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelAccountGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await AccountGroup.findByIdAndUpdate(id, {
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

exports.deleteAccountGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await AccountGroup.findByIdAndUpdate(id, {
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
