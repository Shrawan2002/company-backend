const LisDiscount = require("../models/LisDiscountMasterModel");

exports.createlisdiscount = async (req, res) => {
  try {
    const {
      discount_name,
      effect_on_doctor_share,
      discount_applicable_on,
      discount_type,
      discount_percentage,
      status,
    } = req.body;
    const data = await LisDiscount.create({
      discount_name,
      effect_on_doctor_share,
      discount_applicable_on,
      discount_type,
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

exports.getAlllisdiscount = async (req, res) => {
  try {
    const data = await LisDiscount.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getlisdicountdropdown = async (req, res) => {
  try {
    const data = await LisDiscount.find(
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

exports.updatelisdiscount = async (req, res) => {
  try {
    const { id } = req.params;
    const lisDiscount =
      await LisDiscount.findByIdAndUpdate(id, {
        ...req.body,
        status: "active",
      });
    res.status(200).json({
      success: true,
      data: { ...lisDiscount.toJSON(), ...req.body, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Lis Discount");
  }
};

exports.cancellisdiscount = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await LisDiscount.findByIdAndUpdate(id, {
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

exports.deletelisdiscount = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await LisDiscount.findByIdAndUpdate(id, {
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
