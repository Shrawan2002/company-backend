const RadiologyAuhtorityDoctor = require("../models/RadiologyAuthorityDoctorMasterModel");



exports.createradiologyauthoritydoctormaster = async (req, res) => {
    try {
        const { doctor, status } = req.body;
        if (!doctor) {
            throw new Error("Required field missing.");
        }
        const data = await RadiologyAuhtorityDoctor.create({
            ...req.body,
            status,
            createdAt: new Date(),
        });
        return res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};
exports.getAllradioauthoritydoctormaster = async (req, res) => {
    try {
        const data = await RadiologyAuhtorityDoctor.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllradioauthoritydoctormasterDropdown = async (req, res) => {
    try {
        const data = await RadiologyAuhtorityDoctor.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.updateradiologyauthoritydoctormaster = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await RadiologyAuhtorityDoctor.findByIdAndUpdate(id, {
            ...req.body,
            status: "active",
        });
        res
            .status(200)
            .json({ success: true, data: { ...data.toJSON(), ...req.body } });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelRadiologyauthoritydoctormaster = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await RadiologyAuhtorityDoctor.findByIdAndUpdate(id, {
            status: "inactive",
        });
        res.status(200).json({
            success: true,
            data: { ...data.toJSON(), status: "inactive" },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to delete Radiology Doctor Authority master");
    }
};


exports.deleteRadiologyauthoritydoctormaster = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await RadiologyAuhtorityDoctor.findByIdAndUpdate(id, {
            status: "deleted",
        });
        res.status(200).json({
            success: true,
            data: { ...data.toJSON(), status: "deleted" },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to delete Radiology Doctor Authority master");
    }
};
