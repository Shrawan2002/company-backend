const LisReferralMaster = require("../models/lisRefferalMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await LisReferralMaster.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createlisreferral = async (req, res) => {
  try {
    const { referral_type, referral_name, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    console.log(referral_name, referral_type);
    if (!referral_type || !referral_name) {
      throw new Error("Required field missing.");
    }
    const referral = await LisReferralMaster.create({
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

exports.getAlllisreferral = async (req, res) => {
  try {
    const { referral_name } = req.query;
    const condition = {};
    if (referral_name) {
      condition["referral_name"] = { $regex: referral_name, $options: "i" };
    }
    let query = LisReferralMaster.find(condition);
    query = query.sort({ createdAt: -1 });
    if (!referral_name) {
      query = query.limit(10);
    }
    const referrals = await query;
    res.status(200).json({
      success: true,
      data: referrals,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updatelisreferral = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const referral = await LisReferralMaster.findByIdAndUpdate(id, {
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

exports.cancellisreferral = async (req, res) => {
  try {
    const { id } = req.params;
    const referral = await LisReferralMaster.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...referral.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Referral master");
  }
};

exports.deletelisreferral = async (req, res) => {
  try {
    const { id } = req.params;
    const referral = await LisReferralMaster.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...referral.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Referral master");
  }
};
