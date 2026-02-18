const PayTerms = require("../models/PayTermsFormModel");


exports.createPayTerms = async (req, res) => {
    try {
        const { pay_term, no_of_days } = req.body;
        const data = await PayTerms.create({ pay_term, no_of_days, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllPayTerms = async (req, res) => {
    try {
        const data = await PayTerms.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getPayTermsDropdown = async (req, res) => {
    try {
        const data = await PayTerms.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.updatePayTerms = async (req, res) => {
    try {
        const { id } = req.params;
        const { pay_term, no_of_days, status } = req.body;
        const updatedRecord = await PayTerms.findByIdAndUpdate(
            id,
            { pay_term, no_of_days, status: "active" },
            { new: true }
        );
        if (!updatedRecord) {
            return res.status(404).json({ success: false, message: 'Pay Terms Not found ' });
        }
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, status },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};


exports.cancelPayTerms = async (req, res) => {
    try {
        const { id } = req.params;
        await PayTerms.findByIdAndUpdate(id, { status: "inactive" });
        res
            .status(200)
            .json({ success: true, data: { _id: id, status: "inactive" } });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to Cancel Pay Terms");
    }
};

exports.deletePayTerms = async (req, res) => {
    try {
        const { id } = req.params;
        await PayTerms.findByIdAndUpdate(id, { status: "deleted" });
        res
            .status(200)
            .json({ success: true, data: { _id: id, status: "deleted" } });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to delete Pay Terms Master");
    }
};


