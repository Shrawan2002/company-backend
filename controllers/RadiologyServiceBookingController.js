const RadiologyServiceBookingModel = require("../models/RadiologyServiceBookingModel");
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const ObjectId = require("mongoose").Types.ObjectId;
const os = require("os");
const ListestMastersModel = require("../models/LisTestMasterModel")
const ServiceMastersModel = require("../models/ServiceModel");

const { ageCalculator } = require("../utils/common");


exports.createRadiologyServiceBooking = async (req, res) => {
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
      ...billDetails
    } = req.body;
    const deviceName = os.hostname();
    let bill_no;
    let barcode_no;
const VoucherSeries = await voucherSeries.findOne({
      voucher_type: "RADIOLOGY SERVICE BOOKING",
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
    const radiologyServiceBooking = await RadiologyServiceBookingModel.create({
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
      ...billDetails,
      bill_no,
      barcode_no,
      CreatedByDevice: deviceName,
      status: "active",
      createdAt: new Date(),
    });
    if(radiologyServiceBooking){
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
    res.status(200).json({
      success: true,
      data: radiologyServiceBooking,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Radiology Service Booking");
  }
};

exports.getAllRadiologyServiceBooking = async (req, res) => {
  try {
    const { patient_name, limit } = req.query;
    const condition = {};
    if (patient_name) {
      condition["patient_name"] = { $regex: patient_name, $options: "i" };
    }
    const pipeline = [
      {
        $lookup: {
          from: "servicemasters",
          let: { serviceId: "$service_items.service" },
          pipeline: [
            { $match: { $expr: { $in: ["$_id", "$$serviceId"] } } },
            { $project: { service_name: 1 } },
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
                    service_name: {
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
    if (limit) {
      pipeline.push({ $limit: parseInt(limit, 10) });
    }
    const radiologyServiceBooking = await  RadiologyServiceBookingModel.aggregate(
      pipeline
    );
    const result = radiologyServiceBooking.map((bill) => ({
      ...bill,
    }));
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Radiology Service Booking");
  }
};



exports.getAllRadiologyAcknowledgeServiceBooking = async (req, res) => {
  try {
    const pipeline = [
      {
        $match: {
        radiology_acknowledge: false,
        },
      },
      {
        $lookup: {
          from: "servicemasters",
          let: { serviceId: "$service_items.service" },
          pipeline: [
            {
              $match: {
                $expr: { $in: ["$_id", "$$serviceId"] },
              },
            },
            {
              $project: { service_name: 1, sub_group: 1 },
            },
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
                $let: {
                  vars: {
                    serviceDetail: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$servicesDetails",
                            as: "service",
                            cond: { $eq: ["$$service._id", "$$item.service"] },
                          },
                        },
                        0,
                      ],
                    },
                  },
                  in: {
                    $mergeObjects: [
                      "$$item",
                      {
                        service_name: "$$serviceDetail",
                      },
                    ],
                  },
                },
              },
            },
          },
        },
      },
      {
        $lookup: {
          from: "radiologyroommasters",
          let: {
            subGroup: {
              $arrayElemAt: ["$servicesDetails.sub_group", 0],
            },
          },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$subgroup", "$$subGroup"] },
              },
            },
            {
              $project: {
                room_no: { $arrayElemAt: ["$rooms.room_no", 0] },
              },
            },
          ],
          as: "roomNumberOnly",
        },
      },
      {
        $addFields: {
          room_no: {
            $ifNull: [{ $arrayElemAt: ["$roomNumberOnly.room_no", 0] }, null],
          },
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
                    room_no: "$room_no",
                  },
                ],
              },
            },
          },
        },
      },
      {
        $project: {
          servicesDetails: 0,
          roomDetail: 0,
          roomNumberOnly: 0,
          room_no: 0, // remove helper field used for mapping
        },
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsorDetails",
        },
      },
    ];

    const radiologyServiceBooking = await RadiologyServiceBookingModel.aggregate(pipeline);

    res.status(200).json({
      success: true,
      data: radiologyServiceBooking,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch Radiology Service Booking");
  }
};



exports.cancelRadiologyServiceBooking = async (req, res) => {
  try {
    const { id } = req.params;
    await RadiologyServiceBookingModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Radiology Service Booking");
  }
};

exports.deleteRadiologyServiceBooking = async (req, res) => {
  try {
    const { id } = req.params;
    await RadiologyServiceBookingModel.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Radiology Service Booking");
  }
};

exports.updateRadiologyServiceBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const radiologyservicebooking =
      await RadiologyServiceBookingModel.findByIdAndUpdate(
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
      data: { ...radiologyservicebooking.toJSON(), ...req.body, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Radiology Service Booking");
  }
};





exports.getRadiologyServiceBookingPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");

    // Aggregate query to get billing data
    const [data] = await RadiologyServiceBookingModel.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active"}},

      {
        $lookup: {
          from: "doctors",
          localField: "doctor",
          foreignField: "_id",
          as: "doctor",
        },
      },
      { $unwind: "$doctor" },
      {
        $lookup: {
          from: "sponsors",
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsor",
        },
      },
      { $unwind: "$sponsor" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "ref_by",
          foreignField: "_id",
          as: "ref_by",
        },
      },
      { $unwind: "$ref_by" },
    ]);
    const servicesFromList = await ListestMastersModel.find({
      _id: { $in: data.service_items.map((item) => item.service) },
    });
    const servicesFromMaster = await ServiceMastersModel.find({
      _id: { $in: data.service_items.map((item) => item.service) },
    });

    // Create a map for quick lookup
    const serviceNames = {};
    servicesFromList.forEach((service) => {
      serviceNames[service._id] = service.test_name; // For listestmasters
    });
    servicesFromMaster.forEach((service) => {
      serviceNames[service._id] = service.service_name; // For servicemasters
    });

    // Add the service_name field to each service item
    const services = data.service_items.map((item) => {
      const serviceName = serviceNames[item.service] || "-";
      return {
        ...item,
        service_name: serviceName,
      };
    });

    // Prepare the final result
    const result = {
      receiptNo: data?.bill_no || "-",
      billing_date: data?.date || "-",
      billing_time: data?.time || "-",
      uhid: data?.uhid || "-",
      dateTime: data?.createdAt || "-",
      address: data?.address || "-",
      patientName:
        `${data?.patient_suffix} ${data?.patient_name}` ||
        "-",
      mobile: data?.mobile || "-",
      age: `${(data?.age) || 0}Y`,
      guardian: data?.guardian_name || "-",
      gender: data?.gender || "-",
      ref_by: data?.ref_by.referral_name || "-",
      department: data?.patient?.department?.department || "-",
      doctor: data?.doctor?.name || "-",
      sponsor: data?.sponsor?.name || "-",
      services: services, // Updated with service_name
      total_amt: data?.total_amt || "0",
      net_amt: data?.net_amt || "0",
      service_disc: data?.service_disc || "0",
      total_recpt: data?.total_recpt || "0",
      pay_mode: data?.pay_mode || "0",
      disc_amt: data?.disc_amt || "0",
      balance_amt: data?.balance_amt || "0",
      rec_amt_1: data?.rec_amt_1 || 0,
      rec_amt_2: data?.rec_amt_2 || 0,
    };

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get OPD Billing Print details");
  }
};





exports.getRadiologyServiceBookingReportPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    let filterObj;
    try {
      filterObj = JSON.parse(refId);
    } catch (e) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid refId format" });
    }

    const condition = {};
    if (filterObj.from_date) {
      const fromDate = new Date(filterObj.from_date);
      fromDate.setHours(0, 0, 0, 0);
      condition.createdAt = { $gte: fromDate };
    }
    if (filterObj.to_date) {
      const toDate = new Date(filterObj.to_date);
      toDate.setHours(23, 59, 59, 999);
      condition.createdAt = condition.createdAt || {};
      condition.createdAt.$lte = toDate;
    }

    const data = await RadiologyServiceBookingModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "doctors", 
          localField: "doctor",
          foreignField: "_id",
          as: "doctor_details",
        },
      },
      {
        $lookup: {
          from: "referralmasters", 
          localField: "ref_by",
          foreignField: "_id",
          as: "ref_by_details",
        },
      },
      {
        $lookup: {
          from: "sponsors", 
          localField: "sponsor",
          foreignField: "_id",
          as: "sponsor_details",
        },
      },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_items",
        },
      },
    ]);

    const results = data.map((entry) => {
      const patient = entry.patient || {};
      const doctor = entry.doctor_details[0] || {};
      const ref_by = entry.ref_by_details[0] || {};
      const sponsor = entry.sponsor_details[0] || {};
      const service_items = entry.service_items || [];

      const uhid = entry.uhid || [];
      const ipd_no = entry.ipd_no || [];
      const patientName = ` ${entry.patient_name}`;
      return {
        receiptNo: entry.bill_no || "-",
        billing_date: entry.createdAt
          ? entry.createdAt.toISOString().split("T")[0]
          : "-", 
        uhid: uhid || "-",
        ipd_no: ipd_no || "-",
        patientName: patientName || "-",
        gender: patient.gender || "-",
        age: patient.age || "-",
        guardianName: patient.guardian_name || "-",
        address: patient.address || "-",
        refBy: ref_by.referral_name || "-",
        sponsor: sponsor.name || "-",
        doctor: doctor.name || "-",
        services: service_items.map((service) => ({
          serviceName: service.service_name || "-", 
          quantity: service.quantity || 0,
          rate: service.rate || 0,
          amount: service.amount || 0,
          disc_amt: service.disc_amt || 0,
          gst_amt: service.gst_amt || 0,
        })),
        total_amt: entry.total_amt || "0",
        net_amt: entry.net_amt || "0",
        balance_amt: entry.balance_amt || "0",
        rec_amt_1: entry.rec_amt_1 || "0",
        rec_amt_2: entry.rec_amt_2 || "0",
        tds_amt: entry.tds_amt || "0",
        total_qty: entry.total_qty || "0",
        total_recpt: entry.total_recpt || "0",
        pay_mode: entry.pay_mode || "CASH",
        disc_amt: entry.disc_amt || "0",
        gst_amt: entry.gst_amt || "0",
        remarks: entry.remarks || "-",
        createdBy: entry.createdBy || "-",
        createdAt: entry.createdAt || "-",
      };
    })
    res.status(200).json({ success: true, data: results });
  } catch (err) {
    console.error(err);
    res.status(400).json({
      success: false,
      message: "Failed to get Radiology Service Booking Print details",
    });
  }
};