const TestSubGroup = require("../models/TestSubGroupMasterModel");

exports.createtestsubgroup = async (req, res) => {
  try {
    const { main_group, sub_group } = req.body;

    const data = await TestSubGroup.create({
      sub_group,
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


exports.getAlltestsubgroup = async (req, res) => {
  try {
    const data = await TestSubGroup.find({}, "-__v")
      .populate('main_group', '-__v'); // Populate the main_group field, excluding __v field from the populated document
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};



exports.gettestsubgroupdropdown = async (req, res) => {
  try {
    const data = await TestSubGroup.find(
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

exports.updatetestsubgroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { main_group, sub_group } = req.body;
    const updatedRecord = await TestSubGroup.findByIdAndUpdate(id, {
      main_group,
      sub_group,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, main_group, sub_group, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.canceltestsubgroup = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await TestSubGroup.findByIdAndUpdate(id, {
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

exports.deletetestsubgroup = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await TestSubGroup.findByIdAndUpdate(id, {
      status: "delete",
    });
    res.status(200).json({
      success: true,
      data: { ...deleteRecord, status: "delete" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
