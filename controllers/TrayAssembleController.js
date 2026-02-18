const TrayMaster = require("../models/TrayAssembleModel");


exports.createtray = async (req, res) => {
    try {
        const {
            tray_name,
        } = req.body;
        const data = await TrayMaster.create({
            ...req.body,
            tray_name,
            status: "active",
            createdAt: new Date(),
        });
        res.status(200).json({ success: true, data });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to create  Tray Master");
    }
};

exports.gettraylist = async (req, res) => {
    try {
        const data = await TrayMaster.find(req.query)
            .populate({
                path: 'items.name',
                select: 'main.name -_id',
            });
        res.status(200).json({ success: true, data });
    } catch (err) {
        console.error(err);
        res.status(400).send("Failed to get Tray Master List");
    }
};



exports.updateTray = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            tray_name,
        } = req.body;
        const data = await TrayMaster.findByIdAndUpdate(id, {
            tray_name,
            status: "active",
        });
        res.status(200).json({
            success: true,
            data: {
                ...data.toJSON(),
                tray_name,
                status: "active",
            },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to update Tray Master ");
    }
};

exports.deletetray = async (req, res) => {
    try {
        const { id } = req.params;
        await TrayMaster.findByIdAndUpdate(id, { status: "inactive" });
        res
            .status(200)
            .json({ success: true, data: { _id: id, status: "inactive" } });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to delete Tray Master");
    }
};

exports.gettrayDropdown = async (req, res) => {
    try {
        const data = await TrayMaster.find({
            status: { $ne: "inactive" },
        });
        res.status(200).json({ success: true, data });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to fetch Tray dropdown");
    }
};

