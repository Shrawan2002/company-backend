const OTScheduleModel = require("../models/OTScheduleModel");
const os = require('os'); 

exports.createOTSchedule = async (req, res) => {
  try {
    const { uhid, ...billDetails } = req.body;
    let   schedule_no;
    const deviceName = os.hostname(); 
    const latestScheduleNo = await OTScheduleModel.findOne({}, "schedule_no").sort({
      createdAt: "desc",
    });
    if (latestScheduleNo) {
      schedule_no = latestScheduleNo.schedule_no + 1;
    } else {
      schedule_no = 1;
    }
    const otSchedule = await OTScheduleModel.create({
      uhid,
      ...billDetails,
      schedule_no,
      status: "active",
      CreatedByDevice: deviceName,  
      createdAt: new Date(),
    });
    res.status(200).json({
      success: true,
      data: otSchedule,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create OT Schedule ");
  }
};

exports.getAllOtSchedule = async (req, res) => {
    try {
      const { name,limit,startDate , endDate} = req.query;  
      const condition = {};
      if (startDate && endDate) {
        const startOfDay = new Date(startDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(endDate);
        endOfDay.setHours(23, 59, 59, 999);
        condition.date = { $gte: startOfDay, $lte: endOfDay };
      }
      if (name) {
        condition["patient.first_name"] = { $regex: name, $options: "i" };
      }
      const otScheduleQuery =  OTScheduleModel.aggregate([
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
              from: "indoorregisterations",
              localField: "uhid",
              foreignField: "uhid",
              as: "ipdpatient",
            },
          },
          { $unwind: "$ipdpatient" },
        {
          $lookup: {
            from: "sponsors",
            localField: "patient.sponsor",
            foreignField: "_id",
            as: "patient.sponsor",
          },
        },
        { $unwind: { path: "$patient.sponsor", preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: "servicemasters",
            localField: "surgery_items.surgery",
            foreignField: "_id",
            as: "surgeryDetails",
          },
        },
        {
          $lookup: {
            from: "operationtheatres",
            localField: "optheatre",
            foreignField: "_id",
            as: "otDetails",
          },
        },
        {
          $lookup: {
            from: "regions",
            localField: "surgery_items.region",
            foreignField: "_id",
            as: "regionDetails",
          },
        },
        {
          $lookup: {
            from: "doctors",
            localField: "resource_detail.doctor",
            foreignField: "_id",
            as: "doctorDetails",
          },
        },
        {
          $lookup: {
            from: "equimentmasters",
            localField: "resource_detail.equipment",
            foreignField: "_id",
            as: "equipmentDetails",
          },
        },
        {
            $lookup: {
              from: "roommasters", // Lookup to fetch room details
              localField: "ipdpatient.consultant_detail.room",
              foreignField: "_id",
              as: "roomDetails",
            },
          },
        {
          $addFields: {
            "ipdpatient.consultant_detail.roomDetails": {
            $arrayElemAt: ["$roomDetails", 0], // Add room details to the response
          },
            surgery_items: {
              $map: {
                input: "$surgery_items",
                as: "item",
                in: {
                  $mergeObjects: [
                    "$$item",
                    {
                      surgeryName: {
                        $arrayElemAt: [
                          {
                            $map: {
                              input: {
                                $filter: {
                                  input: "$surgeryDetails",
                                  cond: { $eq: ["$$this._id", "$$item.surgery"] },
                                },
                              },
                              as: "surgery",
                              in: "$$surgery.service_name",
                            },
                          },
                          0,
                        ],
                      },
                      regionName: {
                        $arrayElemAt: [
                          {
                            $map: {
                              input: {
                                $filter: {
                                  input: "$regionDetails",
                                  cond: { $eq: ["$$this._id", "$$item.region"] },
                                },
                              },
                              as: "region",
                              in: "$$region.region",
                            },
                          },
                          0,
                        ],
                      },
                    },
                  ],
                },
              },
            },

     resource_detail: {
  $map: {
    input: "$resource_detail",
    as: "resource",
    in: {
      $mergeObjects: [
        "$$resource",
        {
          // Conditional logic for doctorName or equipmentName
          doctorName: {
            $cond: {
              if: { $gt: [{ $size: "$doctorDetails" }, 0] }, // If doctorDetails exist
              then: {
                $arrayElemAt: [
                  {
                    $map: {
                      input: {
                        $filter: {
                          input: "$doctorDetails",
                          cond: { $eq: ["$$this._id", "$$resource.doctor"] },
                        },
                      },
                      as: "doctor",
                      in: "$$doctor.name",
                    },
                  },
                  0,
                ],
              },
              else: null,
            },
          },
          equipmentName: {
            $cond: {
              if: { $gt: [{ $size: "$equipmentDetails" }, 0] }, // If equipmentDetails exist
              then: {
                $arrayElemAt: [
                  {
                    $map: {
                      input: {
                        $filter: {
                          input: "$equipmentDetails",
                          cond: { $eq: ["$$this._id", "$$resource.equipment"] },
                        },
                      },
                      as: "equipment",
                      in: "$$equipment.equipment",
                    },
                  },
                  0,
                ],
              },
              else: null,
            },
          },
        },
      ],
    },
  },
}
          },
        },
        {
          $project: {
            surgeryDetails: 0,
            regionDetails: 0,
            doctorDetails: 0,
          },
        },
        {
          $match: condition,
        },
        {
          $sort: { createdAt: -1 },
        },
      ]);
      if (limit) {
        otScheduleQuery.limit(Number(limit)); 
      }
      const otSchedule = await otScheduleQuery;
      const result = otSchedule.map((bill) => ({
        ...bill,
        patient: {
          name: `${bill.patient.name_suffix} ${bill.patient.first_name} ${bill.patient.last_name}`,
          sponsor: bill.patient.sponsor?.name,
          mobile_no: bill.patient.address.mobile,
          ot_details : bill.ot_details,
          gender: bill.patient.gender,
          dob: bill.patient.dob,
          consultant: bill.patient?.consultant,
          address: bill.patient.address.address,
          sponsor: bill.patient.sponsor?._id,
          sponsor_name: bill.patient.sponsor?.name,
          guardian_type: bill.patient.guardian_type,
          guardian_name: bill.patient.guardian_name,
          state:bill.patient.address.state,
          city:bill.patient.address.city,
          country: bill.patient.address.country,
        },
        ipdpatient:{
            consultant_detail : bill.ipdpatient.consultant_detail,
            care_taker : bill.ipdpatient.care_taker,
        }
      }));
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error(err);
      res.status(400).send("Failed to fetch OT Schedule");
    }
  };
  

  exports.getAllOtsScheduled = async (req, res) => {
    try {
      const { name } = req.query;
      
      // Check if 'name' is empty or undefined, return empty array if so
      if (!name || name.trim() === '') {
        return res.status(200).json({
          success: true,
          data: [],
        });
      }
  
      const condition = {};
      if (name) {
        condition["booking_mode"] = { $regex: name, $options: "i" };
      }
  
      const otSchedule = await OTScheduleModel.aggregate([
        {
          $match: {
            ot_schedule: "Schedule",
          },
        },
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
            from: "indoorregisterations",
            localField: "uhid",
            foreignField: "uhid",
            as: "ipdpatient",
          },
        },
        { $unwind: "$ipdpatient" },
        {
          $lookup: {
            from: "sponsors",
            localField: "patient.sponsor",
            foreignField: "_id",
            as: "patient.sponsor",
          },
        },
        { $unwind: { path: "$patient.sponsor", preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: "servicemasters",
            localField: "surgery_items.surgery",
            foreignField: "_id",
            as: "surgeryDetails",
          },
        },
        {
          $lookup: {
            from: "operationtheatres",
            localField: "optheatre",
            foreignField: "_id",
            as: "otDetails",
          },
        },
        {
          $lookup: {
            from: "regions",
            localField: "surgery_items.region",
            foreignField: "_id",
            as: "regionDetails",
          },
        },
        {
          $lookup: {
            from: "doctors",
            localField: "resource_detail.doctor",
            foreignField: "_id",
            as: "doctorDetails",
          },
        },
        {
          $lookup: {
            from: "roommasters", // Lookup to fetch room details
            localField: "ipdpatient.consultant_detail.room",
            foreignField: "_id",
            as: "roomDetails",
          },
        },
        {
          $addFields: {
            "ipdpatient.consultant_detail.roomDetails": {
              $arrayElemAt: ["$roomDetails", 0], // Add room details to the response
            },
            surgery_items: {
              $map: {
                input: "$surgery_items",
                as: "item",
                in: {
                  $mergeObjects: [
                    "$$item",
                    {
                      surgeryName: {
                        $arrayElemAt: [
                          {
                            $map: {
                              input: {
                                $filter: {
                                  input: "$surgeryDetails",
                                  cond: { $eq: ["$$this._id", "$$item.surgery"] },
                                },
                              },
                              as: "surgery",
                              in: "$$surgery.service_name",
                            },
                          },
                          0,
                        ],
                      },
                      regionName: {
                        $arrayElemAt: [
                          {
                            $map: {
                              input: {
                                $filter: {
                                  input: "$regionDetails",
                                  cond: { $eq: ["$$this._id", "$$item.region"] },
                                },
                              },
                              as: "region",
                              in: "$$region.region",
                            },
                          },
                          0,
                        ],
                      },
                    },
                  ],
                },
              },
            },
            resource_detail: {
              $map: {
                input: "$resource_detail",
                as: "resource",
                in: {
                  $mergeObjects: [
                    "$$resource",
                    {
                      doctorName: {
                        $arrayElemAt: [
                          {
                            $map: {
                              input: {
                                $filter: {
                                  input: "$doctorDetails",
                                  cond: { $eq: ["$$this._id", "$$resource.doctor"] },
                                },
                              },
                              as: "doctor",
                              in: "$$doctor.name",
                            },
                          },
                          0,
                        ],
                      },
                    },
                  ],
                },
              },
            },
          },
        },
        {
          $project: {
            surgeryDetails: 0,
            regionDetails: 0,
            doctorDetails: 0,
          },
        },
        {
          $match: condition,
        },
        {
          $sort: { createdAt: -1 },
        },
      ]);
  
      const result = otSchedule.map((bill) => ({
        ...bill,
        patient: {
          name: `${bill.patient.name_suffix} ${bill.patient.first_name} ${bill.patient.last_name}`,
          sponsor: bill.patient.sponsor?.name,
          mobile_no: bill.patient.address.mobile,
          ot_details: bill.ot_details,
          gender: bill.patient.gender,
          dob: bill.patient.dob,
          consultant: bill.patient?.consultant,
          address: bill.patient.address.address,
          sponsor: bill.patient.sponsor?._id,
          sponsor_name: bill.patient.sponsor?.name,
          guardian_type: bill.patient.guardian_type,
          guardian_name: bill.patient.guardian_name,
          state: bill.patient.address.state,
          city: bill.patient.address.city,
          country: bill.patient.address.country,
        },
        ipdpatient: {
          consultant_detail: bill.ipdpatient.consultant_detail,
          care_taker: bill.ipdpatient.care_taker,
        },
      }));
  
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error(err);
      res.status(400).send("Failed to fetch OT Schedule");
    }
  };
  
  exports.getAllOtDoneSchedule = async (req, res) => {
    try {
      const { name ,limit} = req.query;  
      const condition = {};
      if (name) {
        condition["patient.first_name"] = { $regex: name, $options: "i" };
      }
      const otScheduleQuery =  OTScheduleModel.aggregate([
        {
          $match: {
            ot_schedule: "Done",
          },
        },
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
            from: "indoorregisterations",
            localField: "uhid",
            foreignField: "uhid",
            as: "ipdpatient",
          },
        },
        { $unwind: "$ipdpatient" },
        {
          $lookup: {
            from: "sponsors",
            localField: "patient.sponsor",
            foreignField: "_id",
            as: "patient.sponsor",
          },
        },
        { $unwind: { path: "$patient.sponsor", preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: "servicemasters",
            localField: "surgery_items.surgery",
            foreignField: "_id",
            as: "surgeryDetails",
          },
        },
        {
          $lookup: {
            from: "operationtheatres",
            localField: "optheatre",
            foreignField: "_id",
            as: "otDetails",
          },
        },
        {
          $lookup: {
            from: "regions",
            localField: "surgery_items.region",
            foreignField: "_id",
            as: "regionDetails",
          },
        },
        {
          $lookup: {
            from: "doctors",
            localField: "resource_detail.doctor",
            foreignField: "_id",
            as: "doctorDetails",
          },
        },
        {
          $lookup: {
            from: "equimentmasters",
            localField: "resource_detail.equipment",
            foreignField: "_id",
            as: "equipmentDetails",
          },
        },
        {
          $lookup: {
            from: "roommasters", // Lookup to fetch room details
            localField: "ipdpatient.consultant_detail.room",
            foreignField: "_id",
            as: "roomDetails",
          },
        },
        {
          $addFields: {
            "ipdpatient.consultant_detail.roomDetails": {
              $arrayElemAt: ["$roomDetails", 0], // Add room details to the response
            },
            surgery_items: {
              $map: {
                input: "$surgery_items",
                as: "item",
                in: {
                  $mergeObjects: [
                    "$$item",
                    {
                      surgeryName: {
                        $arrayElemAt: [
                          {
                            $map: {
                              input: {
                                $filter: {
                                  input: "$surgeryDetails",
                                  cond: { $eq: ["$$this._id", "$$item.surgery"] },
                                },
                              },
                              as: "surgery",
                              in: "$$surgery.service_name",
                            },
                          },
                          0,
                        ],
                      },
                      regionName: {
                        $arrayElemAt: [
                          {
                            $map: {
                              input: {
                                $filter: {
                                  input: "$regionDetails",
                                  cond: { $eq: ["$$this._id", "$$item.region"] },
                                },
                              },
                              as: "region",
                              in: "$$region.region",
                            },
                          },
                          0,
                        ],
                      },
                    },
                  ],
                },
              },
            },
            resource_detail: {
              $map: {
                input: "$resource_detail",
                as: "resource",
                in: {
                  $mergeObjects: [
                    "$$resource",
                    {
                      // Conditional logic for doctorName or equipmentName
                      doctorName: {
                        $cond: {
                          if: { $gt: [{ $size: "$doctorDetails" }, 0] }, // If doctorDetails exist
                          then: {
                            $arrayElemAt: [
                              {
                                $map: {
                                  input: {
                                    $filter: {
                                      input: "$doctorDetails",
                                      cond: { $eq: ["$$this._id", "$$resource.doctor"] },
                                    },
                                  },
                                  as: "doctor",
                                  in: "$$doctor.name",
                                },
                              },
                              0,
                            ],
                          },
                          else: null,
                        },
                      },
                      equipmentName: {
                        $cond: {
                          if: { $gt: [{ $size: "$equipmentDetails" }, 0] }, // If equipmentDetails exist
                          then: {
                            $arrayElemAt: [
                              {
                                $map: {
                                  input: {
                                    $filter: {
                                      input: "$equipmentDetails",
                                      cond: { $eq: ["$$this._id", "$$resource.equipment"] },
                                    },
                                  },
                                  as: "equipment",
                                  in: "$$equipment.equipment",
                                },
                              },
                              0,
                            ],
                          },
                          else: null,
                        },
                      },
                    },
                  ],
                },
              },
            }
          },
        },
        {
          $project: {
            surgeryDetails: 0,
            regionDetails: 0,
            doctorDetails: 0,
          },
        },
        {
          $match: condition,
        },
        {
          $sort: { createdAt: -1 },
        },
      ]);
      if (limit) {
        otScheduleQuery.limit(Number(limit)); // Convert limit to a number
      }
  
      const otSchedule = await otScheduleQuery;
      const result = otSchedule.map((bill) => ({
        ...bill,
        patient: {
          name: `${bill.patient.name_suffix} ${bill.patient.first_name} ${bill.patient.last_name}`,
          sponsor: bill.patient.sponsor?.name,
          mobile_no: bill.patient.address.mobile,
          ot_details: bill.ot_details,
          gender: bill.patient.gender,
          dob: bill.patient.dob,
          consultant: bill.patient?.consultant,
          address: bill.patient.address.address,
          sponsor: bill.patient.sponsor?._id,
          sponsor_name: bill.patient.sponsor?.name,
          guardian_type: bill.patient.guardian_type,
          guardian_name: bill.patient.guardian_name,
          state: bill.patient.address.state,
          city: bill.patient.address.city,
          country: bill.patient.address.country,
        },
        ipdpatient: {
          consultant_detail: bill.ipdpatient.consultant_detail,
          care_taker: bill.ipdpatient.care_taker,
        },
      }));
  
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error(err);
      res.status(400).send("Failed to fetch OT Schedule");
    }
  };

exports.cancelOTScehdule = async (req, res) => {
  try {
    const { id } = req.params;
    await OTScheduleModel.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel OT Schedule");
  }
};

exports.deleteOTSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    await OTScheduleModel.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete OT Schedule");
  }
};

exports.updateOTSchedule = async (req, res) => {
    try {
      const { id } = req.params;
      const updatedByDevice = os.hostname(); 
      const { createdBy, organisation,Remarks, ...updateData } = req.body;
      const updatedSchedule = await OTScheduleModel.findByIdAndUpdate(
        id,
        {
          ...updateData, 
          Remarks,
          status: "active", 
          updatedAt: new Date(), 
          updatedByDevice
        },
        { new: true } 
      );
      if (!updatedSchedule) {
        return res.status(404).json({
          success: false,
          message: "OT Schedule not found",
        });
      }
      res.status(200).json({
        success: true,
        data: updatedSchedule,
      });
    } catch (err) {
      console.error("Error updating OT Schedule:", err); 
      res.status(400).send("Failed to update OT Schedule");
    }
  };
  


  exports.updateCancelSchedule = async (req, res) => {
    try {
      const { id } = req.params;
      const updatedDoc = await OTScheduleModel.findByIdAndUpdate(
        id, 
        { ot_schedule: "Cancelled" }, 
        { new: true } 
      );
      if (!updatedDoc) {
        return res.status(404).json({ success: false, message: "Document not found" });
      }
      res.status(200).json({ success: true, data: updatedDoc });
    } catch (err) {
      console.error("Error in updateCancelSchedule:", err);
      res.status(500).json({ success: false, message: "Failed to update OT schedule" });
    }
  };
  


  exports.updateDoneSchedule = async (req, res) => {
    try {
      const { id } = req.params;
      const updatedDoc = await OTScheduleModel.findByIdAndUpdate(
        id, 
        { ot_schedule: "Done" },
        { new: true } 
      );
      if (!updatedDoc) {
        return res.status(404).json({ success: false, message: "Document not found" });
      }
      res.status(200).json({ success: true, data: updatedDoc });
    } catch (err) {
      console.error("Error in updateCancelSchedule:", err);
      res.status(500).json({ success: false, message: "Failed to update OT schedule" });
    }
  };
  
