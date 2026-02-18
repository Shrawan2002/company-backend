const DeficiencyChecklists = require("../models/DeficiencyCheckListModel");

exports.createDeficiencyChecklists = async (req, res) => {
  try {
    const data = await DeficiencyChecklists.create({
      ...req.body,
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

exports.getAllIpdDetails = async (req, res) => {
  try {
    const data = await DeficiencyChecklists.aggregate([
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
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "ipdpatient",
        },
      },
      { $unwind: "$ipdpatient" },
      {
        $lookup: {
          from: "roommasters",
          localField: "ipdpatient.consultant_detail.room",
          foreignField: "_id",
          as: "ipdpatient.consultant_detail.room",
        },
      },
      { $unwind: "$ipdpatient.consultant_detail.room" },
      {
        $lookup: {
          from: "departments",
          localField: "ipdpatient.consultant_detail.department",
          foreignField: "_id",
          as: "ipdpatient.consultant_detail.department",
        },
      },
      { $unwind: "$ipdpatient.consultant_detail.department" },
      {
        $lookup: {
          from: "doctors",
          localField: "ipdpatient.consultant_detail.doctor",
          foreignField: "_id",
          as: "ipdpatient.consultant_detail.doctor",
        },
      },
      { $unwind: "$ipdpatient.consultant_detail.doctor" },
      {
        $lookup: {
          from: "doctorunits",
          localField: "ipdpatient.consultant_detail.doctor.doctor_unit",
          foreignField: "_id",
          as: "ipdpatient.consultant_detail.doctor.doctor_unit",
        },
      },
      { $unwind: "$ipdpatient.consultant_detail.doctor.doctor_unit" },

      {
        $lookup: {
          from: "wardmasters",
          localField: "ipdpatient.consultant_detail.room.ward",
          foreignField: "_id",
          as: "ipdpatient.consultant_detail.room.ward",
        },
      },
      { $unwind: "$ipdpatient.consultant_detail.room.ward" },
    ]);

    const result = data.map((indoorData) => ({
      ...indoorData,
      patient: {
        name: `${indoorData.patient.name_suffix} ${indoorData.patient.first_name} ${indoorData.patient.last_name}`,
        date: indoorData?.patient?.date,
        mobile: indoorData?.patient?.address?.mobile,
        dob: indoorData?.patient?.dob,
        gender: indoorData?.patient?.gender,
      },
      ipdpatient: {
        consultant_detail: indoorData?.ipdpatient?.consultant_detail,
        dis_date: indoorData?.ipdpatient?.discharge_date,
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
