const IndentRequisition = require("../models/IndentRequisitionModel");
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const os = require("os");

exports.createIndent = async (req, res) => {
  try {
    const deviceName = os.hostname();
    let indent_no;
    const VoucherSeries = await voucherSeries.findOne({
      voucher_type: "INDENT REQUISITION FORM",
    });
    if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
      const { prefix, next_transaction_no, suffix } =
        VoucherSeries.add_details[0];
      if (
        prefix !== undefined &&
        next_transaction_no !== undefined &&
        suffix !== undefined
      ) {
        indent_no = `${prefix}${next_transaction_no}${suffix}`;
      } else {
        console.log(
          "Required fields (prefix, next_transaction_no, suffix) are missing"
        );
      }
    } else {
      console.log("VoucherSeries.add_details is not properly structured");
    }
    const data = await IndentRequisition.create({
      ...req.body,
      indent_no,
      CreatedByDevice: deviceName,
      status: "active",
      createdAt: new Date(),
    });
    if (data) {
      if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
        const nextTransactionNo = "next_transaction_no";
        if (VoucherSeries.add_details[0][nextTransactionNo] !== undefined) {
          const nextTransactionNumber = Number(
            VoucherSeries.add_details[0][nextTransactionNo]
          );
          VoucherSeries.add_details[0][nextTransactionNo] =
            nextTransactionNumber + 1;
          await VoucherSeries.save();
        } else {
          console.log("next_transaction_no not found in add_details[0]");
        }
      } else {
        console.log("VoucherSeries.add_details is not properly structured");
      }
    }
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to create Indent Requisition");
  }
};

exports.getAllIndent = async (req, res) => {
  try {
    const data = await IndentRequisition.aggregate([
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
        $project: {
          _id: 1,
          ipd_no: 1,
          uhid: 1,
          indent_no: 1,
          indent_type: 1,
          patient_type: 1,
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

exports.AuthorizeIndent = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("Incoming app_no:", id);

    const indent = await IndentRequisition.findByIdAndUpdate(
      id,
      { authorize: true },
      { new: true }
    );
    if (!indent) {
      return res
        .status(404)
        .json({ success: false, message: "Indent not found" });
    }

    res.status(200).json({
      success: true,
      data: indent,
      message: "Indent authorized successfully",
    });
  } catch (err) {
    console.error("Error authorizing indent:", err.stack);
    res
      .status(500)
      .json({ success: false, message: "Failed to authorize indent" });
  }
};

exports.getAllIndentIpdBilling = async (req, res) => {
  try {
    const data = await IndentRequisition.aggregate([
      {
        $match: {
          indent_done: false,
        },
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
          // Use only the first patient record for each uhid
          patient: { $arrayElemAt: ["$patientInfo", 0] },
        },
      },
      // Lookup to get indoor registration info based on "ipd_no"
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
      // Lookup to get room information from "roommasters"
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
      // Lookup to get ward information from "wardmasters"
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
      // Lookup to get doctor info from "doctors"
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
      // Lookup to get sponsor information from "sponsors"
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
      // Lookup for medicines from "pharmacyproductmasters"
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "items.medicine",
          foreignField: "_id",
          as: "medicineInfo",
        },
      },
      // Lookup for tests from "listestmasters"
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
      // Lookup to check if indent_no exists in "IndoorService"
      {
        $lookup: {
          from: "indoorservices", // Adjust the collection name here based on your schema
          localField: "indent_no",
          foreignField: "indent_no",
          as: "indoorServiceMatch",
        },
      },
      {
        $project: {
          _id: 1,
          ipd_no: 1,
          uhid: 1,
          indent_no: 1,
          indent_type: 1,
          patient_type: 1,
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

exports.getAllIndentMedicineIssue = async (req, res) => {
  try {
    const data = await IndentRequisition.aggregate([
       {
        $match: {
          status: "active", 
        },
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
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "items.medicine",
          foreignField: "_id",
          as: "medicineInfo",
        },
      },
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
        $addFields: {
          allItemsIssued: {
            $not: {
              $in: [
                false,
                {
                  $map: {
                    input: "$items",
                    as: "item",
                    in: "$$item.indent_issued",
                  },
                },
              ],
            },
          },
        },
      },
      {
        $match: {
          allItemsIssued: { $ne: true },
        },
      },
      {
        $match: {
          indent_type: "M",
        },
      },
      {
        $project: {
          _id: 1,
          ipd_no: 1,
          date: 1,
          uhid: 1,
          indent_no: 1,
          indent_type: 1,
          patient_type: 1,
          location_to:1,
          items: {
            $map: {
              // 🔽🔽🔽 Modified this section to also filter items with status: "active"
              input: {
                $filter: {
                  input: "$items",
                  as: "item",
                  cond: {
                    $and: [
                      { $eq: ["$$item.indent_issued", false] },
                      { $eq: ["$$item.status", "active"] }, // ✅ Added this condition
                    ],
                  },
                },
              },
              as: "item",
              in: {
                medicine: "$$item.medicine",
                batch_no: "$$item.batch_no",
                exp_date: "$$item.exp_date",
                mrp: "$$item.mrp",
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


exports.getAllIndentMedicineReturn = async (req, res) => {
  try {
    const data = await IndentRequisition.aggregate([
      // Lookup to get patient information from "patientregisterations"
      {
        $match: {
          indent_done: false,
        },
      },
      {
        $match: {
          status: "active",
        },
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
          // Use only the first patient record for each uhid
          patient: { $arrayElemAt: ["$patientInfo", 0] },
        },
      },
      // Lookup to get indoor registration info based on "ipd_no"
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
      // Lookup to get room information from "roommasters"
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
      // Lookup to get ward information from "wardmasters"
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
      // Lookup to get doctor info from "doctors"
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
      // Lookup to get sponsor information from "sponsors"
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
      // Lookup for medicines from "pharmacyproductmasters"
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "items.medicine",
          foreignField: "_id",
          as: "medicineInfo",
        },
      },
      // Lookup for tests from "listestmasters"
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
        $match: {
          indent_type: "MR",
        },
      },
      {
        $project: {
          _id: 1,
          date:1,
          ipd_no: 1,
          uhid: 1,
          indent_no: 1,
          indent_type: 1,
          patient_type: 1,
          location_to:1,
          items: {
            $map: {
              input: {
                $filter: {
                  input: "$items",
                  as: "item",
                  cond: {
                    $and: [
                      { $eq: ["$$item.indent_issued", false] },
                      { $eq: ["$$item.status", "active"] }, 
                    ],
                  },
                },
              },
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
