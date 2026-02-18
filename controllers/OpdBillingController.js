const OpdBillingModel = require("../models/OpdBillingModel");
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const opdRequisitionModel = require("../models/OpdRequisitionModel");
const os = require("os");

exports.createOpdBill = async (req, res) => {
  try {
    const { uhid, opd_requisition_id, ...billDetails } = req.body;
    console.log(opd_requisition_id,"REQUISITION ID")
    if (!uhid) {
      throw new Error("UHID Not found");
    }
    let bill_no;
    const deviceName = os.hostname();
    const VoucherSeries = await voucherSeries.findOne({
      voucher_type: "OPD BILLING",
    });
    if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
      const { prefix, next_transaction_no, suffix } =
        VoucherSeries.add_details[0];
      if (
        prefix !== undefined &&
        next_transaction_no !== undefined &&
        suffix !== undefined
      ) {
        bill_no = `${prefix}${next_transaction_no}${suffix}`;
      } else {
        console.log(
          "Required fields (prefix, next_transaction_no, suffix) are missing"
        );
      }
    } else {
      console.log("VoucherSeries.add_details is not properly structured");
    }
    const opdBill = await OpdBillingModel.create({
      uhid,
      ...billDetails,
      bill_no,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    if (opdBill) {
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
    if (opd_requisition_id) {
      const updatedRequisition = await opdRequisitionModel.findByIdAndUpdate(
        opd_requisition_id,
        { opd_requisition: "true", updatedAt: new Date() },
        { new: true }
      );

      if (!updatedRequisition) {
        console.log(`OPD Requisition with ID ${opd_requisition_id} not found`);
      }
    }
    res.status(200).json({
      success: true,
      data: opdBill,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create OPD Bill");
  }
};

exports.getAllOPDBills = async (req, res) => {
  try {
    const { patientName, today, startDate, endDate ,page = 1, limit = 10} = req.query;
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

    const opdBills = await OpdBillingModel.aggregate([
      { $match: matchConditions },
      { $sort: { createdAt: -1 } },
      { $skip: skipCount },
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
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      {
        $unwind: { path: "$patient.sponsor", preserveNullAndEmptyArrays: true },
      },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_servicemasters",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_listestmasters",
        },
      },
      {
        $addFields: {
          service_items: {
            $map: {
              input: "$service_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    service_name: {
                      $cond: {
                        if: {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$service_from_servicemasters",
                                  as: "service",
                                  cond: {
                                    $eq: ["$$service._id", "$$item.service"],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        then: {
                          $arrayElemAt: [
                            "$service_from_servicemasters.service_name",
                            {
                              $indexOfArray: [
                                "$service_from_servicemasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                        else: {
                          $arrayElemAt: [
                            "$service_from_listestmasters.test_name",
                            {
                              $indexOfArray: [
                                "$service_from_listestmasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                      },
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $unset: ["service_from_servicemasters", "service_from_listestmasters"],
      },
    ]);
    const result = opdBills.map((bill) => ({
      ...bill,
      patient: {
        name: `${bill.patient.name_suffix} ${bill.patient.first_name} ${bill.patient.last_name}`,
        sponsor: bill.patient.sponsor?.name,
        mobile_no: bill.patient.address.mobile,
        gender: bill.patient.gender,
        dob: bill.patient.dob,
        consultant: bill.patient?.consultant,
        address: bill.patient.address.address,
        sponsor: bill.patient.sponsor?._id,
        sponsor_name: bill.patient.sponsor?.name,
        guardian_type: bill.patient.guardian_type,
        guardian_name: bill.patient.guardian_name,
        op_no: bill.patient.op_no,
      },
    }));
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch OPD Bills");
  }
};


exports.getAllOPDBillsActiveService = async (req, res) => {
  try {
    const { patientName, today, startDate, endDate, page = 1, limit = 10 } = req.query;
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

    const opdBills = await OpdBillingModel.aggregate([
      { $match: matchConditions },
      { $sort: { createdAt: -1 } },
      { $skip: skipCount },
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
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      {
        $unwind: { path: "$patient.sponsor", preserveNullAndEmptyArrays: true },
      },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_servicemasters",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_listestmasters",
        },
      },
      {
        $addFields: {
          // FILTER only active service items
          service_items: {
            $filter: {
              input: "$service_items",
              as: "item",
              cond: { $eq: ["$$item.status", "active"] },
            },
          },
        },
      },
      {
        $addFields: {
          // MERGE service name from either servicemaster or listestmaster
          service_items: {
            $map: {
              input: "$service_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    service_name: {
                      $cond: {
                        if: {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$service_from_servicemasters",
                                  as: "service",
                                  cond: {
                                    $eq: ["$$service._id", "$$item.service"],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        then: {
                          $arrayElemAt: [
                            "$service_from_servicemasters.service_name",
                            {
                              $indexOfArray: [
                                "$service_from_servicemasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                        else: {
                          $arrayElemAt: [
                            "$service_from_listestmasters.test_name",
                            {
                              $indexOfArray: [
                                "$service_from_listestmasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                      },
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $unset: ["service_from_servicemasters", "service_from_listestmasters"],
      },
    ]);

    const result = opdBills.map((bill) => ({
      ...bill,
      patient: {
        name: `${bill.patient.name_suffix} ${bill.patient.first_name} ${bill.patient.last_name}`,
        sponsor: bill.patient.sponsor?.name,
        mobile_no: bill.patient.address?.mobile,
        gender: bill.patient.gender,
        dob: bill.patient.dob,
        consultant: bill.patient?.consultant,
        address: bill.patient.address?.address,
        sponsor: bill.patient.sponsor?._id,
        sponsor_name: bill.patient.sponsor?.name,
        guardian_type: bill.patient.guardian_type,
        guardian_name: bill.patient.guardian_name,
        op_no: bill.patient.op_no,
      },
    }));

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch OPD Bills");
  }
};


exports.cancelOPDBill = async (req, res) => {
  try {
    const { id } = req.params;
    await OpdBillingModel.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel OPD Bill");
  }
};

exports.deleteOPDBill = async (req, res) => {
  try {
    const { id } = req.params;
    await OpdBillingModel.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete OPD Bill");
  }
};

exports.updateOPDBill = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, oraganisation, ...updateData } = req.body;
    const opdBill = await OpdBillingModel.findByIdAndUpdate(id, {
      ...updateData,
      status: "active",
      updatedAt: new Date(),
      updatedByDevice,
    });
    res.status(200).json({
      success: true,
      data: { opdBill, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated OPD Bill");
  }
};

// Bulk import OPD Billing records
exports.bulkImportOpdBilling = async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: "Please upload a file!" });
    }
    const opdBillingData = await parseOpdBillingExcelData(file);

    for (const billingRecord of opdBillingData) {
      const newOpdBilling = new OpdBillingModel(billingRecord);
      await newOpdBilling.save();
    }

    res.status(200).json({ message: "Bulk data imported successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to import data", error });
  }
};

exports.getAllOPDBillsInvestigation = async (req, res) => {
  try {
    const { patientName } = req.query;
    const matchConditions = {};
    if (patientName) {
      matchConditions["patient.first_name"] = {
        $regex: patientName,
        $options: "i",
      };
    }
    const opdBills = await OpdBillingModel.aggregate([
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
      // Match patient name condition if provided
      {
        $match: matchConditions, // Apply the match condition dynamically
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      {
        $unwind: { path: "$patient.sponsor", preserveNullAndEmptyArrays: true },
      },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_servicemasters",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_listestmasters",
        },
      },
      {
        $addFields: {
          service_items: {
            $map: {
              input: "$service_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    service_name: {
                      $cond: {
                        if: {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$service_from_servicemasters",
                                  as: "service",
                                  cond: {
                                    $eq: ["$$service._id", "$$item.service"],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        then: {
                          $arrayElemAt: [
                            "$service_from_servicemasters.service_name",
                            {
                              $indexOfArray: [
                                "$service_from_servicemasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                        else: {
                          $arrayElemAt: [
                            "$service_from_listestmasters.test_name",
                            {
                              $indexOfArray: [
                                "$service_from_listestmasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                      },
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $unset: ["service_from_servicemasters", "service_from_listestmasters"],
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $limit: 10,
      },
    ]);
    const result = opdBills
      .map((bill) => ({
        ...bill,
        patient: {
          name: `${bill.patient.name_suffix} ${bill.patient.first_name} ${bill.patient.last_name}`,
          sponsor: bill.patient.sponsor?.name,
          mobile_no: bill.patient.address.mobile,
          ref_by: bill.patient.ref_by,
          gender: bill.patient.gender,
          dob: bill.patient.dob,
          consultant: bill.patient?.consultant,
          address: bill.patient.address.address,
          sponsor: bill.patient.sponsor?._id,
          sponsor_name: bill.patient.sponsor?.name,
          guardian_type: bill.patient.guardian_type,
          guardian_name: bill.patient.guardian_name,
          op_no: bill.patient.op_no,
          investigation: bill.investigation,
        },
      }))
      .filter((bill) => bill.patient.investigation === false);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch OPD Bills");
  }
};






exports.getAllOPDBillRadiology = async (req, res) => {
  try {
    const ipdBills = await  OpdBillingModel.aggregate([
      {
        $match: {
        radiology_acknowledge: false,
        },
      },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient"
        }
      },
      {
        $addFields: {
          patient: { $arrayElemAt: ["$patient", 0] }
        }
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor"
        }
      },
      { $unwind: "$patient.sponsor" },
      {
        $addFields: {
          service_items: {
            $filter: {
              input: "$service_items",
              as: "item",
              cond: { $eq: ["$$item.type", "R"] }
            }
          }
        }
      },
      { $unwind: "$service_items" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "serviceMaster"
        }
      },
      {
        $addFields: {
          serviceMaster: { $arrayElemAt: ["$serviceMaster", 0] }
        }
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "listTestMaster"
        }
      },
      {
        $addFields: {
          listTestMaster: { $arrayElemAt: ["$listTestMaster", 0] }
        }
      },
      {
        $lookup: {
          from: "radiologyroommasters",
          localField: "serviceMaster.sub_group",
          foreignField: "subgroup",
          as: "roomDetail"
        }
      },
      {
        $addFields: {
          roomDetail: { $arrayElemAt: ["$roomDetail", 0] }
        }
      },
      {
        $addFields: {
          "service_items.service_name": {
            $cond: {
              if: { $ifNull: ["$serviceMaster.service_name", false] },
              then: "$serviceMaster.service_name",
              else: "$listTestMaster.test_name"
            }
          },
          "service_items.room_no": {
            $ifNull: [{ $arrayElemAt: ["$roomDetail.rooms.room_no", 0] }, null]
          }
        }
      },
      {
        $group: {
          _id: "$_id",
          date: { $first: "$date" },
          patient: { $first: "$patient" },
          doc_no: { $first: "$doc_no" },
          bill_no: { $first: "$bill_no" },
          admission_status: { $first: "$admission_status" },
          service_items: { $push: "$service_items" }
        }
      }
    ]);
    const result = ipdBills.map((bill) => ({
      ...bill,
      patient: {
        name: `${bill.patient.name_suffix} ${bill.patient.first_name} ${bill.patient.last_name}`,
        sponsor: bill.patient.sponsor?.name,
        mobile_no: bill.patient.address.mobile,
        uhid: bill.patient.uhid,
        dob: bill.patient?.dob,
        gender: bill?.patient?.gender,
        consultant: bill?.patient?.consultant,
        address: bill.patient?.address?.address,
        sponsor: bill.patient.sponsor?._id,
        sponsor_name: bill.patient.sponsor?.name,
        guardian_type: bill.patient?.guardian_type,
        guardian_name: bill.patient?.guardian_name
      }
    }));
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch OPD Bills");
  }
};