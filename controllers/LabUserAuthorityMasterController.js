const LabUserAuthorityMaster = require("../models/LabUserAuthorityMasterModel");


exports.createUserAuthority = async (req, res) => {
  try {
    const { user, selectedDoctors, signoff,amend, status } = req.body;
    const existingDoc = await LabUserAuthorityMaster.findOne({ user });
    if (existingDoc) {
      existingDoc.selectedDoctors = [...new Set([...existingDoc.selectedDoctors, ...selectedDoctors])]; 
      existingDoc.status = status || existingDoc.status;
      existingDoc.createdAt = new Date(); 
      await existingDoc.save(); 
      return res.status(200).json({ success: true, data: existingDoc });
    } else {
      const newDoc = await LabUserAuthorityMaster.create({
        user,
        selectedDoctors,
        signoff,
        amend,
        status: status || 'active',
        createdAt: new Date(),
      });
      return res.status(200).json({ success: true, data: newDoc });
    }
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create or update Lab User Authority Master");
  }
};



exports.getUserAuthorityList = async (req, res) => {
  try {
    const { name } = req.query;
    const condition = {};
    if (name) {
      condition["user"] = name;
    }
    const data = await LabUserAuthorityMaster.find(condition)
      .populate("user", "_id first_name last_name")
      .populate("selectedDoctors", "_id doctor");
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch User List");
  }
};

exports.updateUserAuthority = async (req, res) => {
  try {
    const { id } = req.params;
    const {status,user,selectedDoctors,signoff,amend } = req.body;
    const updatedRecord = await LabUserAuthorityMaster.findByIdAndUpdate(id, {
      user,
      selectedDoctors,
      status:"active",
      signoff,
      amend,
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord,user,selectedDoctors,signoff,amend,status},
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


exports.cancelUserAuthority = async (req, res) => {
    try {
      const { id } = req.params;
      await LabUserAuthorityMaster.findByIdAndUpdate(id, { status: "inactive" });
      res.status(200).json({
        success: true,
        data: { _id: id, status: "inactive" },
      });
    } catch (err) {
      console.log(err);
      res.status(400).send("Failed to cancel User Authority Master");
    }
  };

  exports.deleteUserAuthority = async (req, res) => {
    try {
      const { id } = req.params;
      await LabUserAuthorityMaster.findByIdAndUpdate(id, { status: "deleted" });
      res.status(200).json({
        success: true,
        data: { _id: id, status: "deleted" },
      });
    } catch (err) {
      console.log(err);
      res.status(400).send("Failed to cancel User Authority Master");
    }
  };