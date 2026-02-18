const ProductCategory = require("../models/PharmacyProductCategoryModel");


exports.createProductCategory = async (req, res) => {
    try {
        const { category_name, short_name } = req.body;
        const data = await ProductCategory.create({ category_name, short_name, createdAt: new Date() });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getAllProductCategory = async (req, res) => {
    try {
        const data = await ProductCategory.find({}, "-__v");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getProductCategoryDropdown = async (req, res) => {
    try {
        const data = await ProductCategory.find(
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

exports.updateProductCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { category_name, short_name, status } = req.body;
        if (!id || !category_name || !short_name) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }
        const updatedRecord = await ProductCategory.findByIdAndUpdate(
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


exports.cancelProductCategory = async (req, res) => {
    try {
        const { id } = req.params;
        await ProductCategory.findByIdAndUpdate(id, { status: "inactive" });
        res
            .status(200)
            .json({ success: true, data: { _id: id, status: "inactive" } });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to Cancel Product Catgeory");
    }
};

exports.deleteProductCategory = async (req, res) => {
    try {
        const { id } = req.params;
        await ProductCategory.findByIdAndUpdate(id, { status: "deleted" });
        res
            .status(200)
            .json({ success: true, data: { _id: id, status: "deleted" } });
    } catch (err) {
        console.log(err);
        res.status(400).send("Failed to delete Product Category Master");
    }
};


