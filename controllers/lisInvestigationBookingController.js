const lisInvestigationBookingModel = require("../models/lisInvestigationBookingModel");
const opdBillingModel = require("../models/OpdBillingModel");
const ipdBillingModel = require("../models/IndoorServiceModel");
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const os = require("os");
const { ageCalculator } = require("../utils/common");

exports.createinvestigationbooking = async (req, res) => {
  try {
    const {
      uhid,
      ipd_no,
      patient_suffix,
      patient_name,
      mobile_no,
      doctor,
      guardian_type,
      guardian_name,
      address,
      ref_by,
      bookingId,
      bill, // Bill object with only financial fields
      ...restDetails
    } = req.body;

    const deviceName = os.hostname();
    let bill_no;
    let barcode_no;

    const latestInvestigationbooking = await lisInvestigationBookingModel
      .findOne({}, "barcode_no")
      .sort({ createdAt: "desc" });
    
    if (latestInvestigationbooking) {
      barcode_no = latestInvestigationbooking.barcode_no + 1;
    } else {
      barcode_no = 1;
    }
    const VoucherSeries = await voucherSeries.findOne({
      voucher_type: "INVESTIGATION BOOKING",
    });

    if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
      const { prefix, next_transaction_no, suffix } = VoucherSeries.add_details[0];
      if (prefix !== undefined && next_transaction_no !== undefined && suffix !== undefined) {
        bill_no = `${prefix}${next_transaction_no}${suffix}`;
      } else {
        console.log("Required fields (prefix, next_transaction_no, suffix) are missing");
      }
    } else {
      console.log("VoucherSeries.add_details is not properly structured");
    }

    // Create the investigation booking with proper structure
    const investigationBooking = await lisInvestigationBookingModel.create({
      // Patient details
      uhid,
      ipd_no,
      patient_suffix,
      patient_name,
      mobile: mobile_no,
      doctor,
      guardian_type,
      guardian_name,
      address,
      ref_by,
      
      // Other details from restDetails
      ...restDetails,
      
      // Bill details - spread the bill object
      ...bill,
      
      // System fields
      bill_no,
      barcode_no,
      CreatedByDevice: deviceName,
      status: "active",
      createdAt: new Date(),
    });

    // Update voucher series if booking was created successfully
    if (investigationBooking) {
      if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
        const nextTransactionNo = "next_transaction_no";
        if (VoucherSeries.add_details[0][nextTransactionNo] !== undefined) {
          const nextTransactionNumber = Number(VoucherSeries.add_details[0][nextTransactionNo]);
          VoucherSeries.add_details[0][nextTransactionNo] = nextTransactionNumber + 1;
          await VoucherSeries.save();
        } else {
          console.log("next_transaction_no not found in add_details[0]");
        }
      } else {
        console.log("VoucherSeries.add_details is not properly structured");
      }
    }

    // Populate and return the created booking
    const populatedInvestigationBooking = await lisInvestigationBookingModel
      .findById(investigationBooking._id)
      .populate('doctor', 'name')
      .populate('ref_by', 'referral_name')
      .populate('sponsor', 'name')
      .populate('service_items.service', 'test_name');

    res.status(200).json({
      success: true,
      data: populatedInvestigationBooking,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Investigation Booking");
  }
};
exports.getAllinvestigationbooking = async (req, res) => {
  try {
    const { patient_name, limit } = req.query;
    const condition = {};
    // Filter by patient name if provided
    if (patient_name) {
      condition["patient_name"] = { $regex: patient_name, $options: "i" };
    }
    // Build the base aggregation pipeline
    const pipeline = [
      {
        $lookup: {
          from: "listestmasters",
          let: { serviceId: "$service_items.service" },
          pipeline: [
            { $match: { $expr: { $in: ["$_id", "$$serviceId"] } } },
            { $project: { test_name: 1 } },
          ],
          as: "servicesDetails",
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
                    test_name: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$servicesDetails",
                            as: "serviceDetail",
                            cond: {
                              $eq: ["$$serviceDetail._id", "$$item.service"],
                            },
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
      { $project: { servicesDetails: 0 } },
      {
        $lookup: {
          from: "sponsors",
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsorDetails",
        },
      },
      {
        $match: condition,
      },
      {
        $sort: { createdAt: -1 },
      },
    ];

    // Apply limit if provided
    if (limit) {
      pipeline.push({ $limit: parseInt(limit, 10) });
    }

    // Execute the aggregation pipeline
    const investigationBooking = await lisInvestigationBookingModel.aggregate(
      pipeline
    );

    const result = investigationBooking.map((bill) => ({
      ...bill,
    }));

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Investigation Booking");
  }
};

exports.cancelinvestigationbooking = async (req, res) => {
  try {
    const { id } = req.params;
    await lisInvestigationBookingModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Investigation Booking");
  }
};

exports.deleteinvestigationbooking = async (req, res) => {
  try {
    const { id } = req.params;
    await lisInvestigationBookingModel.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Investigation Booking");
  }
};

exports.updateinvestigationbooking = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();

    // Extract fields from request body
    const {
      createdBy,
      organisation,
      CreatedByDevice,
      bill, // Bill object with only financial fields
      ...updateData // Patient details and other fields
    } = req.body;
    // Update the investigation booking
    const investigationBooking = await lisInvestigationBookingModel.findByIdAndUpdate(
      id,
      {
        // Patient details and other fields
        ...updateData,
        
        // Bill details - spread the bill object
        ...bill,
        
        // System fields
        status: "active",
        updatedAt: new Date(),
        updatedByDevice,
      },
      { new: true, runValidators: true }
    );

    if (!investigationBooking) {
      return res.status(404).json({
        success: false,
        message: "Investigation booking not found"
      });
    }

    // Populate the updated record
    const populatedInvestigationBooking = await lisInvestigationBookingModel
      .findById(investigationBooking._id)
      .populate('doctor', 'name')
      .populate('ref_by', 'referral_name')
      .populate('sponsor', 'name')
      .populate('service_items.service', 'test_name');

    res.status(200).json({
      success: true,
      data: populatedInvestigationBooking,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Investigation Booking");
  }
};


exports.getAllInvestigationAndOPDBills = async (req, res) => {
  try {
    const { patient_name, limit, startDate, endDate, name } = req.query;
    const condition = {};
    if (patient_name) {
      condition["patient_name"] = { $regex: patient_name, $options: "i" };
    }

    const matchConditions = {};
    if (startDate && endDate) {
      const startOfDay = new Date(startDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      matchConditions.date = { $gte: startOfDay, $lte: endOfDay };
    }
    if (patient_name) {
      const regex = { $regex: patient_name, $options: "i" };
      matchConditions["$or"] = [{ uhid: regex }, { bill_no: regex }, { "patient.first_name": regex }];
    }

    // Set filter for service_items.isSampleCollected based on 'name' query parameter
    let sampleCollectedFilter;
    if (name === "All") {
      sampleCollectedFilter = null; // No filtering on isSampleCollected for 'All'
    } else if (name === "Collected") {
      sampleCollectedFilter = true; // Only include isSampleCollected == true
    } else if (name === "Pending") {
      sampleCollectedFilter = false; // Only include isSampleCollected == false
    }

    const investigationPipeline = [
      {
        $match: matchConditions,
      },
      {
        $lookup: {
          from: "listestmasters",
          let: { serviceId: "$service_items.service" },
          pipeline: [
            { $match: { $expr: { $in: ["$_id", "$$serviceId"] } } },
            { $project: { test_name: 1 } },
          ],
          as: "servicesDetails",
        },
      },
      {
        $addFields: {
          // Apply filter based on `name` for "Collected" or "Pending", but no filter for "All"
          service_items: {
            $cond: {
              if: { $eq: [sampleCollectedFilter, null] },
              then: "$service_items",  // No filtering when 'All'
              else: {
                $filter: {
                  input: "$service_items",
                  as: "item",
                  cond: { $eq: ["$$item.sample_collected", sampleCollectedFilter] },
                },
              },
            },
          },
        },
      },
      // If `service_items` is empty, exclude the document (for Pending where all sample_collected is true)
      {
        $match: {
          "service_items": { $not: { $size: 0 } },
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
                    test_name: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$servicesDetails",
                            as: "serviceDetail",
                            cond: { $eq: ["$$serviceDetail._id", "$$item.service"] },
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
      { $project: { servicesDetails: 0 } },
      {
        $sort: { createdAt: -1 },
      },
    ];
    const opdPipeline = [
      {
        $match: matchConditions,
      },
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
                                  cond: { $eq: ["$$service._id", "$$item.service"] },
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
        $addFields: {
          service_items: {
            $filter: {
              input: "$service_items",
              as: "item",
              cond: sampleCollectedFilter !== null
                ? { $eq: ["$$item.isSampleCollected", sampleCollectedFilter] }
                : { $or: [{ $eq: ["$$item.isSampleCollected", true] }, { $eq: ["$$item.isSampleCollected", false] }] },
            },
          },
        },
      },
      {
        $match: {
          "service_items.0": { $exists: true },
        },
      },
      {
        $project: {
          patient_name: {
            $concat: [
              { $ifNull: ["$patient.name_suffix", ""] },
              " ",
              { $ifNull: ["$patient.first_name", ""] },
              " ",
              { $ifNull: ["$patient.last_name", ""] },
            ],
          },
          mobile: "$patient.address.mobile",
          uhid: 1,
          gender: "$patient.gender",
          age: "$patient.dob",
          service_items: 1,
          total_amt: 1,
          bill_no: 1,
          date: 1,
          time: 1,
          balance_amt: 1,
          net_amt: 1,
          createdAt: 1,
        },
      },
      {
        $group: {
          _id: "$bill_no",
          patient_name: { $first: "$patient_name" },
          mobile: { $first: "$mobile" },
          uhid: { $first: "$uhid" },
          gender: { $first: "$gender" },
          age: { $first: "$age" },
          service_items: { $first: "$service_items" },
          total_amt: { $first: "$total_amt" },
          bill_no: { $first: "$bill_no" },
          date: { $first: "$date" },
          time: { $first: "$time" },
          balance_amt: { $first: "$balance_amt" },
          net_amt: { $first: "$net_amt" },
          createdAt: { $first: "$createdAt" },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
    ];

    const ipdPipeline = [
      {
        $match: matchConditions,
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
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
                                  cond: { $eq: ["$$service._id", "$$item.service"] },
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
        $addFields: {
          service_items: {
            $filter: {
              input: "$service_items",
              as: "item",
              cond: sampleCollectedFilter !== null
                ? { $eq: ["$$item.isSampleCollected", sampleCollectedFilter] }
                : { $or: [{ $eq: ["$$item.isSampleCollected", true] }, { $eq: ["$$item.isSampleCollected", false] }] },
            },
          },
        },
      },
      {
        $match: {
          "service_items.0": { $exists: true },
        },
      },
      {
        $project: {
          patient_name: {
            $concat: [
              { $ifNull: ["$patient.name_suffix", ""] },
              " ",
              { $ifNull: ["$patient.first_name", ""] },
              " ",
              { $ifNull: ["$patient.last_name", ""] }
            ],
          },
          mobile: "$patient.address.mobile",
          uhid: "$patient.uhid",
          gender: "$patient.gender",
          age: "$patient.dob",
          ipd_no: 1,
          service_items: 1,
          total_amt: 1,
          bill_no: 1,
          date: 1,
          time: 1,
          balance_amt: 1,
          net_amt: 1,
          createdAt: 1,
        },
      },
      {
        $sort: { createdAt: -1 },
      },
    ];
    // Apply limit if provided
    if (limit) {
      opdPipeline.push({ $limit: parseInt(limit, 10) });
      ipdPipeline.push({ $limit: parseInt(limit, 10) });
    }

    // Execute the aggregation for all pipelines
    const [investigationBooking, opdBills, ipdBills] = await Promise.all([
      lisInvestigationBookingModel.aggregate(investigationPipeline),
      opdBillingModel.aggregate(opdPipeline),
      ipdBillingModel.aggregate(ipdPipeline),
    ]);

    // Return the response
    res.status(200).json({
      success: true,
      data: {
        investigationBookings: investigationBooking,
        opdBills: opdBills,
        ipdBills: ipdBills,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch Investigation Booking and OPD Bills");
  }
};







