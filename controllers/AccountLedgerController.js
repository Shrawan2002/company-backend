const AccountLedger = require("../models/AccountLedgerModel");

exports.createAccountLedger = async (req, res) => {
  try {
    const data = await AccountLedger.create({
      ...req.body,
      status: "active",
      createdAt: new Date(),
    });
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to created  Account Ledger");
  }
};

exports.updateAccountLedger = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await AccountLedger.findByIdAndUpdate(id, {
      ...req.body,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), ...req.body, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Account Ledger");
  }
};

exports.cancelAccountLedger = async (req, res) => {
  try {
    const { id } = req.params;
    await AccountLedger.findByIdAndUpdate(id, { status: "inactive" });
    res
      .status(200)
      .json({ success: true, data: { _id: id, status: "inactive" } });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Cancel Account Ledger");
  }
};

exports.deleteAccountLedger = async (req, res) => {
  try {
    const { id } = req.params;
    await AccountLedger.findByIdAndUpdate(id, { status: "deleted" });
    res
      .status(200)
      .json({ success: true, data: { _id: id, status: "deleted" } });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Account Ledger");
  }
};

exports.getAllAccountLegder = async (req, res) => {
  try {
    const data = await AccountLedger.find().populate("groupname");
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get all Account Ledger");
  }
};

exports.getAccountLedgerDropdown = async (req, res) => {
  try {
    const data = await AccountLedger.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load Account Ledger");
  }
};
