const DiscountAuthority = require("../models/LisDiscountAuthorityModel");

exports.creatediscountauhtority = async (req, res) => {
    try {
        const { discount_authority, } = req.body;

        const data = await DiscountAuthority.create({
            discount_authority,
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

exports.getAllDiscountAuthority = async (req, res) => {
    try {
        const data = await DiscountAuthority.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getdiscountauthoritydropdown = async (req, res) => {
    try {
        const data = await DiscountAuthority.find(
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

exports.updateDiscountAuthority = async (req, res) => {
    try {
        const { id } = req.params;
        const { discount_authority } = req.body;
        const updatedRecord = await DiscountAuthority.findByIdAndUpdate(id, {
            discount_authority,
            status: "active",
        });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, discount_authority, status: "active" },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};
exports.canceldiscountauthority = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await DiscountAuthority.findByIdAndUpdate(id, {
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

exports.deletediscountauthority = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await DiscountAuthority.findByIdAndUpdate(id, {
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
