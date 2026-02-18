const IpdCancelIndent = require("../models/IpdIndentCancelModel")
const IndentRequisition = require("../models/IndentRequisitionModel");
const os = require("os");

exports.createCancelIpdIndent = async (req, res) => {
  const { indent_no, items } = req.body;

  try {
    const deviceName = os.hostname();
    const latestEntry = await IpdCancelIndent.findOne({})
      .sort({ createdAt: -1 })
      .select('cancel_no')
      .lean();
    let nextCancelNo = "IC-01";
    if (latestEntry && latestEntry.cancel_no) {
      const latestNumber = parseInt(latestEntry.cancel_no.replace("IC-", ""), 10);
      const newNumber = latestNumber + 1;
      nextCancelNo = `IC-${newNumber.toString().padStart(2, "0")}`;
    }
    const data = await IpdCancelIndent.create({
      ...req.body,
      cancel_no: nextCancelNo,
      CreatedByDevice: deviceName,
      status: "active",
      createdAt: new Date(),
    });
    const indentData = await IndentRequisition.findOne({ indent_no });
    if (indentData) {
      const updatedItems = indentData.items.map(item => {
        const matchedCancelItem = items.find(cancelItem =>
          cancelItem.medicine.toString() === item.medicine.toString()
        );
        if (matchedCancelItem) {
          return {
            ...item.toObject(),
            status: "inactive"
          };
        }
        return item;
      });

      indentData.items = updatedItems;
      const allInactive = updatedItems.every(item => item.status === "inactive");
      if (allInactive) {
        indentData.status = "inactive"; 
      }
      await indentData.save();
    }
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error("Error creating Cancel Indent:", err);
    res.status(400).send("Failed to create Indent Requisition");
  }
};



exports.getAllIndentCancel = async (req, res) => {
    const {name} = req.query;
    const matchStage = name
      ? [
          {
            $match: {
              cancel_no: {
                $regex: `^${name}`, 
                $options: "i",
              },
            },
          },
        ]
      : [];
  try {
    const data = await IpdCancelIndent.aggregate([
      ...matchStage,
      {
        $sort: { createdAt: -1 },
      },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patientInfo",
        },
      },
      {
        $addFields: {
          patient: { $arrayElemAt: ["$patientInfo", 0] },
        },
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "patientIpdInfo",
        },
      },
      {
        $unwind: {
          path: "$patientIpdInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "roommasters",
          localField: "patientIpdInfo.consultant_detail.room",
          foreignField: "_id",
          as: "roomInfo",
        },
      },
      {
        $unwind: {
          path: "$roomInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "wardmasters",
          localField: "roomInfo.ward",
          foreignField: "_id",
          as: "wardInfo",
        },
      },
      {
        $unwind: {
          path: "$wardInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "doctors",
          localField: "patientIpdInfo.consultant_detail.doctor",
          foreignField: "_id",
          as: "patientIpdInfo.doctorInfo",
        },
      },
      {
        $unwind: {
          path: "$patientIpdInfo.doctorInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "patientInfo.sponsor",
          foreignField: "_id",
          as: "patientInfo.sponsorInfo",
        },
      },
      {
        $unwind: {
          path: "$patientInfo.sponsorInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      // Lookup for medicines from pharmacyproductmasters
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "items.medicine",
          foreignField: "_id",
          as: "medicineInfo",
        },
      },
      // Lookup for tests from listestmasters
      {
        $lookup: {
          from: "listestmasters",
          localField: "items.test",
          foreignField: "_id",
          as: "labInfo",
        },
      },
      {
        $lookup: {
          from: "servicemasters",
          localField: "items.service_name",
          foreignField: "_id",
          as: "serviceInfo",
        },
      },
      {
        $lookup: {
          from: "indentrequisitions",
          localField: "indent_no",
          foreignField: "indent_no",
          as: "indentRequisitions",
        },
      },
      {
        $unwind: {
          path: "$indentRequisitions",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          ipd_no: 1,
          uhid: 1,
          indent_date: 1,
          indent_no: 1,
          indent_type: 1,
          patient_type: 1,
          cancel_no: 1,
          date: 1,
          indentRequisitions:{
           location_to:1,
           createdBy:1
          },
          items: {
            $map: {
              input: "$items",
              as: "item",
              in: {
                medicine: "$$item.medicine",
                batch_no: "$$item.batch_no",
                exp_date: "$$item.exp_date",
                medicineDetails: {
                  name: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: "$medicineInfo",
                          as: "medInfo",
                          cond: { $eq: ["$$medInfo._id", "$$item.medicine"] },
                        },
                      },
                      0,
                    ],
                  },
                },
                quantity: "$$item.quantity",
                // rate: {
                //     $arrayElemAt: [
                //         {
                //             $filter: {
                //                 input: '$medicineInfo',
                //                 as: 'medInfo',
                //                 cond: { $eq: ['$$medInfo._id', '$$item.medicine'] }
                //             }
                //         },
                //         0
                //     ]
                // },
                test: "$$item.test",
                testDetails: {
                  test_name: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: "$labInfo",
                          as: "lab",
                          cond: { $eq: ["$$lab._id", "$$item.test"] },
                        },
                      },
                      0,
                    ],
                  },
                },
                service: "$$item.service_name",
                serviceDetails: {
                  service_name: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: "$serviceInfo",
                          as: "service",
                          cond: {
                            $eq: ["$$service._id", "$$item.service_name"],
                          },
                        },
                      },
                      0,
                    ],
                  },
                },
              },
            },
          },
          authorize: 1,
          status: 1,
          createdAt: 1,
          "patient.name_suffix": 1,
          "patient.first_name": 1,
          "patient.last_name": 1,
          "patient.consultant": 1,
          "patient.gender": 1,
          "patientInfo.sponsor": 1,
          "patient.dob": 1,
          "patientIpdInfo.consultant_detail": 1,
          "patientIpdInfo.room": 1,
          "roomInfo.bed_no": 1,
          "wardInfo.name": 1,
          "patientIpdInfo.doctorInfo.name": 1,
          "patientInfo.sponsorInfo._id": 1,
          "patientInfo.sponsorInfo.name": 1,
          "roomInfo.room_no": 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};
