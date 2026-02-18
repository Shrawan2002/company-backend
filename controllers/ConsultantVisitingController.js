const ConsultantVisitingModel = require("../models/ConsutantVisitingModel");
const os = require("os");

exports.createConsultantVisit = async (req, res) => {
  try {
    const deviceName = os.hostname();
    const lastVisit = await ConsultantVisitingModel
      .findOne({})
      .sort({ createdAt: -1 }) 
      .select('doc_no');
    let newDocNumber = 1;
    if (lastVisit && lastVisit.doc_no) {
      const lastNumber = parseInt(lastVisit.doc_no.replace('VC-', ''), 10);
      if (!isNaN(lastNumber)) {
        newDocNumber = lastNumber + 1;
      }
    }
    const docNo = `VC-${newDocNumber}`;
    const consultantVisit = await ConsultantVisitingModel.create({
      ...req.body,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
      doc_no: docNo,
    });
    res.status(200).json({
      success: true,
      data: consultantVisit,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to create Consultant Visiting");
  }
};

exports.getAllConsultantVisit = async (req, res) => {
  try {
    const {
      patientName,
      today,
      startDate,
      endDate,
      page = 1,
      limit = 10,
    } = req.query;

    const matchConditions = {};

    if (startDate && endDate) {
      const startOfDay = new Date(startDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      matchConditions.date = { $gte: startOfDay, $lte: endOfDay };
    }

    if (today === "1") {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      matchConditions.date = { $gte: startOfDay, $lte: endOfDay };
    }

    if (patientName) {
      const regex = { $regex: patientName, $options: "i" };
      matchConditions["$or"] = [
        { uhid: regex },
        { ipd_no: regex },
        { doc_no: regex },
        { "patient.first_name": regex },
      ];
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skipCount = (pageNum - 1) * limitNum;

    const VisitCharges = await ConsultantVisitingModel.aggregate([
      { $match: matchConditions },
      { $sort: { createdAt: -1 } },
      { $skip: skipCount },
      { $limit: limitNum },

      // Lookup patient basic info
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

      // Lookup IPD registration
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "ipdpatient",
        },
      },
      {
        $addFields: {
          ipdpatient: { $arrayElemAt: ["$ipdpatient", 0] },
        },
      },

      // Lookup room data
      {
        $lookup: {
          from: "roommasters",
          localField: "ipdpatient.consultant_detail.room",
          foreignField: "_id",
          as: "roomDetail",
        },
      },
      {
        $addFields: {
          "ipdpatient.room": { $arrayElemAt: ["$roomDetail", 0] },
        },
      },

      // Final projection
      {
        $project: {
          doc_no: 1,
          date: 1,
          time: 1,
          charge_per_visit: 1,
          createdAt: 1,
          department: 1,
          doctor: 1,
          doctor_shift: 1,
          ipd_no: 1,
          no_of_visit: 1,
          total_amount: 1,
          visit_type: 1,
          uhid: 1,
          status: 1,
          remarks: 1,
          patient: {
            _id: 1,
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            gender: 1,
            sponsor: 1,
            address: { mobile: 1 },
            dob: 1,
            uhid: 1,
          },
          ipdpatient: {
            _id: 1,
            uhid: 1,
            ipd_no: 1,
            admission_status: 1,
            consultant_detail: {
              bed_no: 1,
              room: 1,
              department: 1,
            },
            room: {
              _id: 1,
              room_no: 1,
              ward: 1,
              floor: 1,
              nurse_station: 1,
            },
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: VisitCharges,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch Ward Wise Visit Charges");
  }
};



exports.updateConsultantVisit = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const patientRegisteration =
      await ConsultantVisitingModel.findByIdAndUpdate(
        id,
        {
          ...updateData,
          status: "active",
          updatedAt: new Date(),
          updatedByDevice,
        },
        { new: true }
      );
    res.status(200).json({
      success: true,
      data: patientRegisteration,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Consultant Visiting");
  }
};


exports.cancelConsultantVisit = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await ConsultantVisitingModel.findByIdAndUpdate(id, {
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

exports.deleteConsultantVisit = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await ConsultantVisitingModel.findByIdAndUpdate(id, {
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