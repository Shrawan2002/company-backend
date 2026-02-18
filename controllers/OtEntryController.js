const OTEntryModel = require("../models/OtEntryModel");
const os = require('os'); 

exports.createOTEntry = async (req, res) => {
  try {
    const { uhid, ...billDetails } = req.body;
    let   ot_no;
    const deviceName = os.hostname(); 
    const latestOTNo = await OTEntryModel.findOne({}, "ot_no").sort({
      createdAt: "desc",
    });
    if (latestOTNo) {
      ot_no = latestOTNo.ot_no + 1;
    } else {
      ot_no = 1;
    }
    const otEntry = await OTEntryModel.create({
      uhid,
      ...billDetails,
      ot_no,
      status: "active",
      CreatedByDevice: deviceName,  
      createdAt: new Date(),
    });
    res.status(200).json({
      success: true,
      data: otEntry,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create OT Entry");
  }
};

exports.getAllOtEntry = async (req, res) => {
    try {
      const { name,limit } = req.query;  
      const condition = {};
      if (name) {
        condition["patient.first_name"] = { $regex: name, $options: "i" };
      }
      const otEntryQuery =  OTEntryModel.aggregate([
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
      if (limit) {
        otEntryQuery.limit(Number(limit)); // Convert limit to a number
      }
  
      const otEntry = await otEntryQuery;
  
      const result = otEntry.map((bill) => ({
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
            care_taker : bill.ipdpatient.care_taker
        }
      }));
  
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error(err);
      res.status(400).send("Failed to fetch OT Entry");
    }
  };
 
exports.cancelOTEntry = async (req, res) => {
  try {
    const { id } = req.params;
    await OTEntryModel.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel OT Entry");
  }
};

exports.deleteOTEntry = async (req, res) => {
  try {
    const { id } = req.params;
    await OTEntryModel.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete OT Entry");
  }
};

exports.updateOTEntry = async (req, res) => {
    try {
      const { id } = req.params;
      const updatedByDevice = os.hostname(); 
      const { createdBy, organisation,Remarks, ...updateData } = req.body;
      const updatedSchedule = await OTEntryModel.findByIdAndUpdate(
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
          message: "OT Entry not found",
        });
      }
      res.status(200).json({
        success: true,
        data: updatedSchedule,
      });
    } catch (err) {
      console.error("Error updating OT Schedule:", err); 
      res.status(400).send("Failed to update OT Entry");
    }
  };
  
