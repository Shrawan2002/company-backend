const Frequency = require("../models/FrequencyMasterModel");

const checkDefaultType = async (recordId = null) => {
    const condition = { status: "default" };
    if (recordId) {
        condition._id = { $ne: recordId };
    }
    const defaultRecord = await Frequency.findOne(condition);
    if (defaultRecord) {
        throw new Error("Default record already present");
    }
};

exports.createFrequency = async (req, res) => {
    try {
        const { frequency, status } = req.body;
        if (status === "default") {
            await checkDefaultType();
        }
        const data = await Frequency.create({ frequency, status, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllFrequency = async (req, res) => {
    try {
        const data = await Frequency.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getFrequencyDropdown = async (req, res) => {
    try {
        const data = await Frequency.find(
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

exports.updateFrquency = async (req, res) => {
    try {
        const { id } = req.params;
        const { frequency, status } = req.body;
        if (status === "default") {
            await checkDefaultType(id);
        }
        const updatedRecord = await Frequency.findByIdAndUpdate(id, { status, frequency });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, frequency, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelFrequency = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await Frequency.findByIdAndUpdate(id, {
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


exports.deleteFrequency = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await Frequency.findByIdAndUpdate(id, {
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
