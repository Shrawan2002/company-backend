const Discount = require("../models/DiscountModel");

exports.createDiscount = async (req, res) => {
  console.log(req.body, "HELLLO REQ BODY ");
  try {
    const { discount_name, status, discount_percentage } = req.body;
    const data = await Discount.create({
      discount_name,
      discount_percentage,
      status: "active",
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

exports.getAllDiscount = async (req, res) => {
  try {
    const data = await Discount.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getDiscountDropdown = async (req, res) => {
  try {
    const data = await Discount.find(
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

exports.updateDiscount = async (req, res) => {
  try {
    const { id } = req.params;
    const { discount_name, status, discount_percentage } = req.body;

    const updatedRecord = await Discount.findByIdAndUpdate(id, {
      discount_name,
      discount_percentage,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, discount_percentage, discount_name, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelDiscount = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await Discount.findByIdAndUpdate(id, {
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

exports.deleteDiscount = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Discount.findByIdAndUpdate(id, {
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
