const TestMainGroup = require("../models/LisTestMainGroupMasterModel");

exports.createtestmaingroup = async (req, res) => {
  try {
    const { main_group } = req.body;

    const data = await TestMainGroup.create({
      main_group,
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

exports.getAlltestmaingroup = async (req, res) => {
  try {
    const data = await TestMainGroup.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.gettestmaingroupdropdown = async (req, res) => {
  try {
    const data = await TestMainGroup.find(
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

exports.updatetestmaingroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { main_group } = req.body;
    const updatedRecord = await TestMainGroup.findByIdAndUpdate(id, {
      main_group,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, main_group, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.canceltestmaingroup = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await TestMainGroup.findByIdAndUpdate(id, {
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

exports.deletetestmaingroup = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await TestMainGroup.findByIdAndUpdate(id, {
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
