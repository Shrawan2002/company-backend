const DischargeMode = require("../models/DischargeModeModel");

const checkDefaultType = async (recordId = null) => {
    const condition = { status: "default" };
    if (recordId) {
        condition._id = { $ne: recordId };
    }
    const defaultRecord = await DischargeMode.findOne(condition);
    if (defaultRecord) {
        throw new Error("Default record already present");
    }
};

exports.createDischargeMode = async (req, res) => {
    try {
        const { discharge_mode_name, status } = req.body;
        if (status === "default") {
            await checkDefaultType();
        }
        const data = await DischargeMode.create({ discharge_mode_name, status, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllDischarge = async (req, res) => {
    try {
        const data = await DischargeMode.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getDischargeModedropdown = async (req, res) => {
    try {
        const data = await DischargeMode.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");;
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.updateDischargeMode = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, discharge_mode_name } = req.body;
        if (status === "default") {
            await checkDefaultType(id);
        }
        const updatedRecord = await DischargeMode.findByIdAndUpdate(id, { discharge_mode_name, status });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, discharge_mode_name, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelDischargeMode = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await DischargeMode.findByIdAndUpdate(id, {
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

exports.deleteDischargeMode = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await DischargeMode.findByIdAndUpdate(id, {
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
