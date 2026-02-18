const IcpSubGroup = require("../models/IcpSubGroupMasterModel");



exports.createIcpSubGroup = async (req, res) => {
  try {
    const { icp_group, icp_subgroup,status } = req.body;
    const data = await IcpSubGroup.create({
      icp_group,
      icp_subgroup,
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

exports.getAllIcpSubGroup = async (req, res) => {
  try {
    const data = await IcpSubGroup.find({}, "-__v")
    .populate('icp_group')
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getIcpSubGroupDropdown = async (req, res) => {
  try {
    const data = await IcpSubGroup.find(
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

exports.updateIcpSubGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, icp_group ,icp_subgroup} = req.body;
    const updatedRecord = await IcpSubGroup.findByIdAndUpdate(id, {
      icp_group,
      icp_subgroup,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, icp_group, icp_subgroup,status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelIcpSubGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await IcpSubGroup.findByIdAndUpdate(id, {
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

exports.deleteIcpSubGroup = async (req, res) => {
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
