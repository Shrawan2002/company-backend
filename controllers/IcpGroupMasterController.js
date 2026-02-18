const IcpGroup = require("../models/IcpGroupMasterModel");



exports.createIcpGroup = async (req, res) => {
  try {
    const { icp_group, status } = req.body;
    const data = await IcpGroup.create({
      icp_group,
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

exports.getAllIcpGroup = async (req, res) => {
  try {
    const data = await IcpGroup.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getIcpGroupDropdown = async (req, res) => {
  try {
    const data = await IcpGroup.find(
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

exports.updateIcpGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, icp_group } = req.body;
    const updatedRecord = await IcpGroup.findByIdAndUpdate(id, {
      icp_group,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, icp_group, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelIcpGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await IcpGroup.findByIdAndUpdate(id, {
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

exports.deleteIcpGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await IcpGroup.findByIdAndUpdate(id, {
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
