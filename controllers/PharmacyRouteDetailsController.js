const PharmacyRouteDetails = require("../models/PharmacyRouteDetailsModel");


exports.createRouteDetails = async (req, res) => {
    try {
        const { route_name, status } = req.body;
        const data = await PharmacyRouteDetails.create({ route_name, status, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllRoute = async (req, res) => {
    try {
        const data = await PharmacyRouteDetails.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getRouteDropdown = async (req, res) => {
    try {
        const data = await PharmacyRouteDetails.find({});
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.updateRoute = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, route_name } = req.body;
        const updatedRecord = await PharmacyRouteDetails.findByIdAndUpdate(id, { route_name, status: "active" });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, route_name, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelRoute = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await PharmacyRouteDetails.findByIdAndUpdate(id, {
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

exports.deleteRoute = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await PharmacyRouteDetails.findByIdAndUpdate(id, {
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
