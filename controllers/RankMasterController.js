const RankMaster = require("../models/RankMasterModel");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await RankMaster.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createRankMaster = async (req, res) => {
  try {
    const { rankname, status } = req.body;
    if (status === "default") {
      await checkDefaultType();
    }
    const data = await RankMaster.create({
      rankname,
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

exports.getAllRankMaster = async (req, res) => {
  try {
    const data = await RankMaster.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getRankMasterDropdown = async (req, res) => {
  try {
    const data = await RankMaster.find(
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

exports.updateRankMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rankname } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const updatedRecord = await RankMaster.findByIdAndUpdate(id, {
      rankname,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, rankname, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deleteRankMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await RankMaster.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...deleteRecord, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
