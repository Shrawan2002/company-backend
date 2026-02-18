const WardWiseConsultantVisitChargesModel = require("../models/WardWiseConsultantVisitChargesModel");
const os = require("os");

exports.createVisitCharges = async (req, res) => {
  try {
    const deviceName = os.hostname();
    const { consultant, department, sponsor, visit_type } = req.body;
    const existingEntry = await WardWiseConsultantVisitChargesModel.findOne({
      consultant,
      department,
      sponsor,
      visit_type,
    });
    if (existingEntry) {
      return res.status(400).json({
        success: false,
        message: "This combination of consultant, department, sponsor, and visit type already exists.",
      });
    }
    const consultantVisitCharges = await WardWiseConsultantVisitChargesModel.create({
      ...req.body,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });

    res.status(200).json({
      success: true,
      data: consultantVisitCharges,
    });
  } catch (err) {
    console.error("Error in createVisitCharges:", err);
    res.status(500).json({
      success: false,
      message: "Failed to create Ward Wise Consultant Visit Charges",
    });
  }
};

exports.getAllVisitCharges = async (req, res) => {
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
        { bill_no: regex },
        { "patient.first_name": regex },
      ];
    }
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skipCount = (pageNum - 1) * limitNum;
    const VisitCharges = await WardWiseConsultantVisitChargesModel.aggregate([
      { $match: matchConditions },
      { $sort: { createdAt: -1 } },
      { $skip: skipCount },
      { $limit: limitNum },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant",
          foreignField: "_id",
          as: "doctor",
        },
      },
      { $unwind: { path: "$doctor", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "departments",
          localField: "department",
          foreignField: "_id",
          as: "department",
        },
      },
      { $unwind: { path: "$department", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "sponsors",
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsor",
        },
      },
      { $unwind: { path: "$sponsor", preserveNullAndEmptyArrays: true } },
      { $unwind: { path: "$ward_charges", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "wardmasters",
          localField: "ward_charges.ward",
          foreignField: "_id",
          as: "ward_info",
        },
      },
      { $unwind: { path: "$ward_info", preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          "ward_charges.name": "$ward_info.name",
        },
      },
      {
        $group: {
          _id: "$_id",
          doc: { $first: "$$ROOT" },
          ward_charges: { $push: "$ward_charges" },
        },
      },
      {
        $addFields: {
          "doc.ward_charges": "$ward_charges",
        },
      },
      {
        $replaceRoot: {
          newRoot: "$doc",
        },
      },
      {
        $project: {
          ward_info: 0,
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


exports.cancelVisitCharges = async (req, res) => {
  try {
    const { id } = req.params;
    await WardWiseConsultantVisitChargesModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Ward Wise Consultant Visit Charges");
  }
};

exports.deleteVisitCharges = async (req, res) => {
  try {
    const { id } = req.params;
    await WardWiseConsultantVisitChargesModel.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Ward Wise Consultant Visit Charges");
  }
};

exports.updateVisitCharges = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, oraganisation, ...updateData } = req.body;
    const visitCharges =
      await WardWiseConsultantVisitChargesModel.findByIdAndUpdate(id, {
        ...updateData,
        status: "active",
        updatedAt: new Date(),
        updatedByDevice,
      });
    res.status(200).json({
      success: true,
      data: { visitCharges, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res
      .status(400)
      .send("Failed to updated Ward Wise Consultant Visit Charges");
  }
};


exports.getWardCharge = async (req, res) => {
  try {
    const {
      consultant,
      department,
      sponsor,
      visit_type,
      doctor_shift,
      ward,
    } = req.query;
    if (!consultant || !department || !sponsor || !visit_type || !doctor_shift || !ward) {
      return res.status(400).json({ error: 'All fields are required in query.' });
    }
    const record = await WardWiseConsultantVisitChargesModel.findOne({
      consultant,
      department,
      sponsor,
      visit_type,
      doctor_shift,
      status: 'active',
    });
    if (!record) {
      return res.status(404).json({ error: 'No matching visit charge record found.' });
    }
    const matchedWard = record.ward_charges.find(
      (item) => item.ward.toString() === ward
    );
    if (!matchedWard) {
      return res.status(404).json({ error: 'Ward not found in ward_charges.' });
    }
    return res.status(200).json({
      charge: matchedWard.charge,
      quantity: matchedWard.quantity,
    });
  } catch (error) {
    console.error('Error fetching ward charge:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};
