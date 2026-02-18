const ReferralMaster = require("../models/ReferalModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await ReferralMaster.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createReferralMaster = async (req, res) => {
  try {
    const { referral_type, referral_name, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    console.log(referral_name, referral_type);
    if (!referral_type || !referral_name) {
      throw new Error("Required field missing.");
    }
    const referral = await ReferralMaster.create({
      ...req.body,
      status,
      createdAt: new Date(),
    });
    return res.status(200).json({
      success: true,
      referral,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
exports.getAllReferralMaster = async (req, res) => {
  try {
    const { referral_name } = req.query;
    const condition = {};
    if (referral_name) {
      condition["referral_name"] = { $regex: referral_name, $options: "i" };
    }
    let query = ReferralMaster.find(condition);
    query = query.sort({ createdAt: -1 });
    if (!referral_name) {
      query = query.limit(10);
    }
    const data = await query;
    res.status(200).json({
      success: true,
      data: data,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error fetching Product Master",
      error: error.message,
    });
  }
};

exports.updatedReferralMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const referral = await ReferralMaster.findByIdAndUpdate(id, {
      ...req.body,
      status,
    });
    res
      .status(200)
      .json({ success: true, data: { ...referral.toJSON(), ...req.body } });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelReferralMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const referral = await ReferralMaster.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...referral.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Cancel Doctor master");
  }
};

exports.deleteReferralMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const referral = await ReferralMaster.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...referral.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Doctor master");
  }
};

exports.getReferralMasterDropdown = async (req, res) => {
  try {
    const data = await ReferralMaster.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load Referral Master list");
  }
};
