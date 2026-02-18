const TherapeuticCIF = require("../models/TherapeuticCifModel");


exports.createTherapeutic = async (req, res) => {
    try {
        const { therapeutic_name, status } = req.body;
        const data = await TherapeuticCIF.create({ therapeutic_name, status, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllTherapeutic = async (req, res) => {
    try {
        const data = await TherapeuticCIF.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getTherapeuticDropdown = async (req, res) => {
    try {
        const data = await TherapeuticCIF.find(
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

exports.updateTheraPeutic = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, therapeutic_name } = req.body;
        const updatedRecord = await TherapeuticCIF.findByIdAndUpdate(id, { therapeutic_name, status: "active" });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, therapeutic_name, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};


exports.cancelTherapeutic = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await TherapeuticCIF.findByIdAndUpdate(id, {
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

exports.deleteTherapeutic = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await TherapeuticCIF.findByIdAndUpdate(id, {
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
