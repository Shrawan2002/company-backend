const Authority = require("../models/AuthorityMasterModel");


exports.createAuthority = async (req, res) => {
  try {
    const { authority, status } = req.body;
    const data = await Authority.create({ authority, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllAuthority = async (req, res) => {
  try {
   const data = await Authority.find({ status: { $ne: "deleted" } }, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAuthoritydropdown = async (req, res) => {
  try {
    const data = await Authority.find(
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

exports.updateAuthority = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, authority } = req.body;
    const updatedRecord = await Authority.findByIdAndUpdate(id, { authority, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, authority, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelAuthority = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await Authority.findByIdAndUpdate(id, {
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

exports.deleteauthority = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Authority.findByIdAndUpdate(id, {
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


