const DoseMaster = require("../models/DoseMasterModel");

const checkDefaultType = async (recordId = null) => {
    const condition = { status: "default" };
    if (recordId) {
        condition._id = { $ne: recordId };
    }
    const defaultRecord = await DoseMaster.findOne(condition);
    if (defaultRecord) {
        throw new Error("Default record already present");
    }
};

exports.createDose = async (req, res) => {
    try {
        const { dose, status } = req.body;
        if (status === "default") {
            await checkDefaultType();
        }
        const data = await DoseMaster.create({ dose, status, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllDose = async (req, res) => {
    try {
        const data = await DoseMaster.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getDoseDropdown = async (req, res) => {
    try {
        const data = await DoseMaster.find(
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

exports.updateDose = async (req, res) => {
    try {
        const { id } = req.params;
        const { dose, status } = req.body;
        if (status === "default") {
            await checkDefaultType(id);
        }
        const updatedRecord = await DoseMaster.findByIdAndUpdate(id, { status, dose });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, dose, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelDose = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await DoseMaster.findByIdAndUpdate(id, {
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

exports.deleteDose = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await DoseMaster.findByIdAndUpdate(id, {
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
