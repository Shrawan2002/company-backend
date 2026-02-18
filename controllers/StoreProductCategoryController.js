const StoreProductCategory = require("../models/StoreProductCategoryModel");


exports.createStoreProductCategory = async (req, res) => {
    try {
        const { category_name, short_name } = req.body;
        const data = await StoreProductCategory.create({ category_name, short_name, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllStoreProductCategory = async (req, res) => {
    try {
        const data = await StoreProductCategory.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getStoreProductCategoryDropdown = async (req, res) => {
    try {
        const data = await StoreProductCategory.find(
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

exports.updateStoreProductCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { category_name, short_name, status } = req.body;
        if (!id || !category_name || !short_name) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }
        const updatedRecord = await StoreProductCategory.findByIdAndUpdate(
            id,
            { category_name, short_name, status: "active" },
            { new: true }
        );
        if (!updatedRecord) {
            return res.status(404).json({ success: false, message: 'Product category not found' });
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


exports.cancelStoreProductCategory = async (req, res) => {
    try {
        const { id } = req.params;
        await StoreProductCategory.findByIdAndUpdate(id, { status: "inactive" });
        res
            .status(200)
            .json({ success: true, data: { _id: id, status: "inactive" } });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to Cancel Product Catgeory");
    }
};

exports.deleteStoreProductCategory = async (req, res) => {
    try {
        const { id } = req.params;
        await StoreProductCategory.findByIdAndUpdate(id, { status: "deleted" });
        res
            .status(200)
            .json({ success: true, data: { _id: id, status: "deleted" } });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to delete Product Category Master");
    }
};


