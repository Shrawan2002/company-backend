const UserManagementModel = require("../models/UserManagementModel");

exports.createUser = async (req, res) => {
  try {
    const { type } = req.query;
    const data = await UserManagementModel.create({
      ...req.body,
      status: "active",
      createdAt: new Date(),
      type,
    });
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create User");
  }
};

exports.getUserList = async (req, res) => {
  try {
    const { type } = req.query;
    const data = await UserManagementModel.find({ type }).populate("role");
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch User List");
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await UserManagementModel.findByIdAndUpdate(id, {
      ...req.body,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), ...req.body, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update User");
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await UserManagementModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res
      .status(200)
      .json({ success: true, data: { _id: id, status: "inactive" } });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete user");
  }
};
