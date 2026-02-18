const PurchaseOrderTerms = require("../models/PurchaseOrderTermsModel");

exports.createPurchaseTerms = async (req, res) => {
  try {
    const { purchase_term, status } = req.body;
    const data = await PurchaseOrderTerms.create({
      purchase_term,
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

exports.getAllPurchaseTerms = async (req, res) => {
  try {
    const data = await PurchaseOrderTerms.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getPurchaseTermsDropdown = async (req, res) => {
  try {
    const data = await PurchaseOrderTerms.find(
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

exports.updatePurchaseTerms = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, purchase_term } = req.body;
    const updatedRecord = await PurchaseOrderTerms.findByIdAndUpdate(id, {
      purchase_term,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, purchase_term, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelPurchaseTerms = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await PurchaseOrderTerms.findByIdAndUpdate(id, {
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

exports.deletePurchaseOrderTerms = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await PurchaseOrderTerms.findByIdAndUpdate(id, {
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
