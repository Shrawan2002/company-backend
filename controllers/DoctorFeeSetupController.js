const DoctorFeeSetupModel = require("../models/DoctorFeeSetupModel");

const checkExistingDoctorFeeSetup = async ({ sponsor, doctor }, _id = null) => {
  const condition = { sponsor, doctor };
  if (_id) {
    condition._id = { $ne: _id };
  }
  const existingRecord = await DoctorFeeSetupModel.findOne(condition);
  if (existingRecord) throw new Error("Record already present");
};

const checkOPDFeeSetup = (list = []) => {
  const opdTypeIdObj = {};

  list.forEach(({ opd_type }) => {
    if (opd_type) {
      if (opdTypeIdObj[opd_type]) {
        throw new Error("OPD Type Duplicate Found");
      }
      opdTypeIdObj[opd_type] = 1;
    }
  });
};



exports.createDoctorFeeSetup = async (req, res) => {
  try {
    const { sponsor, doctor, opd_type_fee } = req.body;
    console.log(req.body);
    await checkExistingDoctorFeeSetup({ doctor, sponsor });
    checkOPDFeeSetup(opd_type_fee);
    const data = await DoctorFeeSetupModel.create({
      sponsor,
      doctor,
      opd_type_fee,
      status: "active",
      createdAt: new Date(),
    });
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Doctor Fee Setup");
  }
};

exports.getDoctorFeeSetupList = async (req, res) => {
  try {
    const data = await DoctorFeeSetupModel.find(req.query)
      .populate("sponsor")
      .populate("doctor")
      .populate("opd_type_fee.opd_type");
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Doctor Fee Setup List");
  }
};

exports.updateDoctorFeeSetup = async (req, res) => {
  try {
    console.log(req.body);
    const { id } = req.params;
    const { sponsor, doctor, opd_type_fee } = req.body;
    await checkExistingDoctorFeeSetup({ doctor, sponsor }, id);
    checkOPDFeeSetup(opd_type_fee);
    const data = await DoctorFeeSetupModel.findByIdAndUpdate(id, {
      sponsor,
      doctor,
      opd_type_fee,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: {
        ...data.toJSON(),
        sponsor,
        doctor,
        opd_type_fee,
        status: "active",
      },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Doctor Fee Setup");
  }
};

exports.cancelDoctorFeeSetup = async (req, res) => {
  try {
    const { id } = req.params;
    await DoctorFeeSetupModel.findByIdAndUpdate(id, { status: "inactive" });
    res
      .status(200)
      .json({ success: true, data: { _id: id, status: "inactive" } });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Doctor Fee Setup");
  }
};

exports.deleteDoctorFeeSetup = async (req, res) => {
  try {
    const { id } = req.params;
    await DoctorFeeSetupModel.findByIdAndUpdate(id, { status: "deleted" });
    res
      .status(200)
      .json({ success: true, data: { _id: id, status: "deleted" } });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Doctor Fee Setup");
  }
};

exports.getDoctorFeeSetupDropdown = async (req, res) => {
  try {
    const data = await DoctorFeeSetupModel.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Doctor Fee Setup dropdown");
  }
};
