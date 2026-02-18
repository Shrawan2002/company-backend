const Category = require("../models/LisCategoryMasterModel");

exports.createcategory = async (req, res) => {
  try {
    const { category_name } = req.body;

    const data = await Category.create({
      category_name,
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

exports.getAllcategory = async (req, res) => {
  try {
    const data = await Category.find(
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

exports.getcategorydropdown = async (req, res) => {
  try {
    const data = await Category.find({ status: { $ne: "inactive" } }, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updatecategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { category_name } = req.body;
    const updatedRecord = await Category.findByIdAndUpdate(id, {
      category_name,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, category_name, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


exports.cancelcategory = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await Category.findByIdAndUpdate(id, {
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

exports.deletecategory = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Category.findByIdAndUpdate(id, {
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
