const tpaClaimAmount = require("../models/TpaClaimAmountModels");

function getMidnightInIST(date) {
  const now = date ? new Date(date) : new Date();
  now.setHours(0, 0, 0, 0);
  const istOffset = 5.5 * 60; 
  now.setMinutes(now.getMinutes() + istOffset);
  return now;
}
function getEndnightInIST(date) {
  const now = date ? new Date(date) : new Date();
  now.setHours(23, 59, 59, 59);
  const istOffset = 5.5 * 60; 
  now.setMinutes(now.getMinutes() + istOffset);
  return now;
}


exports.createTpaClaimAmount = async (req, res) => {
  try {
    const claimAmount = await tpaClaimAmount.create({
      ...req.body,
      createdAt: new Date(),
    });
    return res.status(200).json({
      success: true,
      data:claimAmount,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


exports.getAllTpaClaimAmount = async (req, res) => {
const { name, page, limit } = req.query;
  const condition = {};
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
        $match: condition,
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
        {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorPatient",
        },
      },
      { $unwind: "$indoorPatient" },
      {
        $lookup: {
          from: "doctors",
          localField: "indoorPatient.consultant_detail.doctor",
          foreignField: "_id",
          as: "indoorPatient.consultant_detail.doctor",
        },
      },
      { $unwind: "$indoorPatient.consultant_detail.doctor" },
      {
        $sort: { createdAt: -1 },
      },
    ];
    if (pageNum && limitNum) {
      aggregationPipeline.push({ $skip: skip });
      aggregationPipeline.push({ $limit: limitNum });
    }
    const data = await tpaClaimAmount.aggregate(aggregationPipeline);
    const result = data.map((indoorData) => ({
      ...indoorData,
      patient: {
        name: `${indoorData?.patient?.name_suffix} ${indoorData?.patient?.first_name} ${indoorData?.patient?.last_name}`,
        mobile: indoorData?.patient?.address?.mobile,
        address: indoorData?.patient?.address?.address,
        state: indoorData?.patient?.address?.state,
        country: indoorData?.patient?.address?.country,
        city: indoorData?.patient?.address?.city,
        gender: indoorData?.patient?.gender,
        sponsor: indoorData?.patient?.sponsor,
        doctor: indoorData?.consultantDetail?.doctor?.name,
        dob: indoorData?.patient?.dob,
        _id: indoorData?.patient?._id,
      },
    }));
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to list all Indoor Registeration");
  }
};


exports.updateTpaClaimAmount = async (req, res) => {
  try {
    const { id } = req.params;
    const claimAmount = await tpaClaimAmount.findByIdAndUpdate(id, {
      ...req.body,
    });
    res
      .status(200)
      .json({ success: true, data: { ...claimAmount.toJSON(), ...req.body } });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


exports.cancelTpaClaimAmount = async (req, res) => {
  try {
    const { id } = req.params;
    const claimAmount = await tpaClaimAmount.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...claimAmount.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Cancel Tpa Claim Amount");
  }
};



exports.deleteTpaClaimAmount = async (req, res) => {
  try {
    const { id } = req.params;
    const claimAmount = await tpaClaimAmount.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...claimAmount.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Tpa Claim Amount");
  }
};



exports.TpaClaimAmountStatusReportPrint = async(req,res) =>{
    try {
    const { refId } = req.query;
    const filterObj = JSON.parse(refId);
    const condition = { status: "active" };
    if (filterObj?.from_date) {
      const today = getMidnightInIST(filterObj.from_date);
      const date = today instanceof Date ? today : new Date(today);
      condition.date = { $gte: date };
    }
    if (filterObj?.to_date) {
      const today = getEndnightInIST(filterObj.to_date);
      const date = today instanceof Date ? today : new Date(today);
      if (condition.date) {
        condition.date["$lte"] = date;
      } else {
        condition.date = { $lte: date };
      }
    }
    const patientRegisterationData = await tpaClaimAmount.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
            {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "ipdPatient",
        },
      },
      { $unwind: "$ipdPatient" },
      {
        $lookup: {
          from: "doctors",
          localField: "ipdPatient.consultant_detail.doctor",
          foreignField: "_id",
          as: "ipdPatient.doctor",
        },
      },
      { $unwind: "$ipdPatient.doctor" },
      {
        $project: {
          date: 1,
          uhid: 1,
          ipd_no:1,
          createdAt: 1,
          createdBy: 1,
          bill_amt:1,
          claim_id:1,
          initial_amt:1,
          initial_date:1,
          initial_remarks:1,
          claim_amt:1,
          claim_date:1,
          claim_remarks:1,
          approved_amt:1,
          approved_date:1,
          approved_remarks:1,
          received_amt:1,
          received_date:1,
          received_remarks:1,
          tds_amt:1,
          hospital_disc:1,
         co_payment:1,
         other_charges:1,
          ipdPatient:{
            doctor:{
              name:1
            }
          },
          patient:{
          address:{
            address:1,
            mobile :1,
          },
          dob:1,
          gender:1,
          name_suffix :1,
          first_name:1,
          last_name:1,
          sponsor:{
            name:1
          },
          }
        },
      },
    ]);
    res.status(200).json({
      success: true,
      data: patientRegisterationData,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Tpa Claim Amount Print Details");
  }
}