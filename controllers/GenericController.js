const Generic = require("../models/GenericModel");



exports.createGeneric = async (req, res) => {
    try {
        const { generic_name, status } = req.body;
        const data = await Generic.create({
            generic_name,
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

exports.getAllGeneric = async (req, res) => {
    try {
        const data = await Generic.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getGenericDropdown = async (req, res) => {
    try {
        const data = await Generic.find(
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

exports.updateGeneric = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, generic_name } = req.body;

        const updatedRecord = await Generic.findByIdAndUpdate(id, {
            generic_name,
            status: "active",
        });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, generic_name, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelGeneric = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await Generic.findByIdAndUpdate(id, {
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

exports.deleteGeneric = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await Generic.findByIdAndUpdate(id, {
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
