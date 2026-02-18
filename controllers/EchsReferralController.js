const EchsReferralModel = require("../models/EchsReferralModel");

exports.createEchsReferral = async (req, res) => {
  try {
    
    const echsReferral = await EchsReferralModel.create({
      ...req.body,
      createdAt: new Date(),
    });
    return res.status(200).json({
      success: true,
      data: echsReferral,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllEchsReferral = async (req, res) => {
 const { name, startDate, endDate, page=1, limit=10 } = req.query;
  const condition = {};
  if (startDate && endDate) {
    const startOfDay = new Date(startDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(endDate);
    endOfDay.setHours(23, 59, 59, 999);
    condition.date = { $gte: startOfDay, $lte: endOfDay };
  }
  if (name) {
    const regex = { $regex: name, $options: "i" };
    condition["$or"] = [{ uhid: regex }, 
      { ipd_no: regex },
      { 'patient.first_name': regex }
    ];
  }
  const pageNum = page ? parseInt(page, 10) : null;
  const limitNum = limit ? parseInt(limit, 10) : null;
  const skip = pageNum && limitNum ? (pageNum - 1) * limitNum : 0;

  try {
    const aggregationPipeline  = [
      { $match: condition },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limitNum },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      {
        $addFields: {
          patient: { $arrayElemAt: ["$patient", 0] },
        },
      },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.doctor",
        },
      },
      { $unwind: "$patient.doctor" },
    ];
    const data = await EchsReferralModel.aggregate(aggregationPipeline);
    const result = data.map((echsData) => ({
      ...echsData,
      patient: {
        name: `${echsData?.patient?.name_suffix} ${echsData?.patient?.first_name} ${echsData?.patient?.last_name}`,
        mobile: echsData?.patient?.address?.mobile,
        address: echsData?.patient?.address?.address,
        state: echsData?.patient?.address?.state,
        country: echsData?.patient?.address?.country,
        city: echsData?.patient?.address?.city,
        gender: echsData?.patient?.gender,
        sponsor: echsData?.patient?.sponsor,
        doctor: echsData?.patient.doctor?.name,
        dob: echsData?.patient?.dob,
        _id: echsData?.patient?._id,
        credit : echsData.patient?.credit,
      },
    }));
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to list all ECHS Referral");
  }
};

exports.updateEchsReferral = async (req, res) => {
  try {
    const { id } = req.params;
    const echs = await EchsReferralModel.findByIdAndUpdate(id, {
      ...req.body,
    });
    res
      .status(200)
      .json({ success: true, data: { ...echs.toJSON(), ...req.body } });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelEchsReferral = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelEchsReferral = await EchsReferralModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...cancelEchsReferral.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel ECHS Referral ");
  }
};

exports.deleteEchsReferral = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await EchsReferralModel.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...doctor.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Echs Referral ");
  }
};


