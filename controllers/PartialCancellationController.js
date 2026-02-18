const PartialCancellationModel = require("../models/PartialCancellationModel");
const OpdBillingModel = require("../models/OpdBillingModel");
const IpdBillingModel = require("../models/IndoorServiceModel");

const os = require("os");

exports.createPartialCancellationOpdService = async (req, res) => {
  const { voucher_type, bill_no, service_items } = req.body;

  try {
    const deviceName = os.hostname();

    // Generate cancellation number
    const lastCancellation = await PartialCancellationModel.findOne({})
      .sort({ createdAt: -1 })
      .select("cancellation_no");

    let nextNumber = 1;
    if (lastCancellation?.cancellation_no) {
      const lastNumber = parseInt(
        lastCancellation.cancellation_no.replace("PC-", ""),
        10
      );
      if (!isNaN(lastNumber)) nextNumber = lastNumber + 1;
    }

    const cancellationNo = `PC-${nextNumber}`;

    // Create the cancellation record
    const partialCancellation = await PartialCancellationModel.create({
      ...req.body,
      cancellation_no: cancellationNo,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });

    // Fetch OPD Bill
    const opdBill = await OpdBillingModel.findOne({ bill_no });
    if (!opdBill) {
      return res
        .status(404)
        .json({ success: false, message: "OPD Bill not found" });
    }

    let updated = false;

    // Deactivate cancelled service items
    opdBill.service_items = opdBill.service_items.map((item) => {
      const match = service_items.find(
        (s) =>
          s.service.toString() === item.service.toString() &&
          item.status === "active"
      );
      if (match) {
        item.status = "inactive";
        updated = true;
      }
      return item;
    });

    // If at least one service was deactivated, update top-level fields
    if (updated) {
      // Filter remaining active services
      const activeServices = opdBill.service_items.filter(
        (item) => item.status === "active"
      );

      if (pay_mode === "Credit") {
        const total_amt = activeServices.reduce(
          (sum, item) => sum + (item.amount || 0),
          0
        );
        const disc_amt = activeServices.reduce(
          (sum, item) => sum + (item.disc_amt || 0),
          0
        );
        const gst_amt = activeServices.reduce(
          (sum, item) => sum + (item.gst_amt || 0),
          0
        );
        const net_amt = activeServices.reduce(
          (sum, item) => sum + (item.net_amt || 0),
          0
        );
        const total_qty = activeServices.reduce(
          (sum, item) => sum + (item.quantity || 0),
          0
        );
        const rec_amt_1 = 0;
        const rec_amt_2 = 0; // adjust if needed
        const total_recpt = 0;
        const balance_amt = net_amt;
        // Update top-level fields
        opdBill.total_amt = total_amt;
        opdBill.disc_amt = disc_amt;
        opdBill.gst_amt = gst_amt;
        opdBill.net_amt = net_amt;
        opdBill.total_qty = total_qty;
        opdBill.rec_amt_1 = 0;
        opdBill.rec_amt_2 = 0;
        opdBill.total_recpt = 0;
        opdBill.balance_amt = balance_amt < 0 ? 0 : balance_amt;
        await opdBill.save();
      } else if (pay_mode === "CASH") {
        const total_amt = activeServices.reduce(
          (sum, item) => sum + (item.amount || 0),
          0
        );
        const disc_amt = activeServices.reduce(
          (sum, item) => sum + (item.disc_amt || 0),
          0
        );
        const gst_amt = activeServices.reduce(
          (sum, item) => sum + (item.gst_amt || 0),
          0
        );
        const net_amt = activeServices.reduce(
          (sum, item) => sum + (item.net_amt || 0),
          0
        );
        const total_qty = activeServices.reduce(
          (sum, item) => sum + (item.quantity || 0),
          0
        );
        const rec_amt_1 = 0;
        const rec_amt_2 = 0;
        const total_recpt = 0;
        const balance_amt = 0;
        opdBill.total_amt = total_amt;
        opdBill.disc_amt = disc_amt;
        opdBill.gst_amt = gst_amt;
        opdBill.net_amt = net_amt;
        opdBill.total_qty = total_qty;
        opdBill.rec_amt_1 = net_amt;
        opdBill.rec_amt_2 = 0;
        opdBill.total_recpt = net_amt;
        opdBill.balance_amt = 0;
        await opdBill.save();
      } else if (pay_mode === "Bank") {
        const total_amt = activeServices.reduce(
          (sum, item) => sum + (item.amount || 0),
          0
        );
        const disc_amt = activeServices.reduce(
          (sum, item) => sum + (item.disc_amt || 0),
          0
        );
        const gst_amt = activeServices.reduce(
          (sum, item) => sum + (item.gst_amt || 0),
          0
        );
        const net_amt = activeServices.reduce(
          (sum, item) => sum + (item.net_amt || 0),
          0
        );
        const total_qty = activeServices.reduce(
          (sum, item) => sum + (item.quantity || 0),
          0
        );
        const rec_amt_1 = 0;
        const rec_amt_2 = 0;
        const total_recpt = 0;
        const balance_amt = 0;
        opdBill.total_amt = total_amt;
        opdBill.disc_amt = disc_amt;
        opdBill.gst_amt = gst_amt;
        opdBill.net_amt = net_amt;
        opdBill.total_qty = total_qty;
        opdBill.rec_amt_1 = 0;
        opdBill.rec_amt_2 = net_amt;
        opdBill.total_recpt = net_amt;
        opdBill.balance_amt = 0;
        await opdBill.save();
      } else if (pay_mode === "Both") {
        const total_amt = activeServices.reduce(
          (sum, item) => sum + (item.amount || 0),
          0
        );
        const disc_amt = activeServices.reduce(
          (sum, item) => sum + (item.disc_amt || 0),
          0
        );
        const gst_amt = activeServices.reduce(
          (sum, item) => sum + (item.gst_amt || 0),
          0
        );
        const net_amt = activeServices.reduce(
          (sum, item) => sum + (item.net_amt || 0),
          0
        );
        const total_qty = activeServices.reduce(
          (sum, item) => sum + (item.quantity || 0),
          0
        );
        const rec_amt_1 = 0;
        const rec_amt_2 = 0;
        const total_recpt = 0;
        const balance_amt = 0;
        opdBill.total_amt = total_amt;
        opdBill.disc_amt = disc_amt;
        opdBill.gst_amt = gst_amt;
        opdBill.net_amt = net_amt;
        opdBill.total_qty = total_qty;
        opdBill.rec_amt_1 = net_amt / 2;
        opdBill.rec_amt_2 = net_amt / 2;
        opdBill.total_recpt = net_amt;
        opdBill.balance_amt = 0;
        await opdBill.save();
      }
    }
    return res.status(200).json({
      success: true,
      data: partialCancellation,
      message: updated
        ? "Partial cancellation created and OPD services updated."
        : "Partial cancellation created, but no matching OPD services found.",
    });
  } catch (err) {
    console.error("Error in Partial Cancellation:", err);
    return res.status(400).send("Failed to create Partial Cancellation");
  }
};

exports.createPartialCancellationIpdService = async (req, res) => {
  const { voucher_type, bill_no, service_items, pay_mode } = req.body;
  try {
    const deviceName = os.hostname();

    // Generate cancellation number
    const lastCancellation = await PartialCancellationModel.findOne({})
      .sort({ createdAt: -1 })
      .select("cancellation_no");

    let nextNumber = 1;
    if (lastCancellation?.cancellation_no) {
      const lastNumber = parseInt(
        lastCancellation.cancellation_no.replace("PC-", ""),
        10
      );
      if (!isNaN(lastNumber)) nextNumber = lastNumber + 1;
    }

    const cancellationNo = `PC-${nextNumber}`;

    // Create the cancellation record
    const partialCancellation = await PartialCancellationModel.create({
      ...req.body,
      cancellation_no: cancellationNo,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });

    // Fetch OPD Bill
    const ipdBill = await IpdBillingModel.findOne({ bill_no });
    if (!ipdBill) {
      return res
        .status(404)
        .json({ success: false, message: "IPD Bill not found" });
    }

    let updated = false;

    // Deactivate cancelled service items
    ipdBill.service_items = ipdBill.service_items.map((item) => {
      const match = service_items.find(
        (s) =>
          s.service.toString() === item.service.toString() &&
          item.service_status === "active"
      );
      if (match) {
        item.service_status = "inactive";
        updated = true;
      }
      return item;
    });

    // If at least one service was deactivated, update top-level fields
    if (updated) {
      const activeServices = ipdBill.service_items.filter(
        (item) => item.service_status === "active"
      );
      if (pay_mode === "Credit") {
        const total_amt = activeServices.reduce(
          (sum, item) => sum + (item.amount || 0),
          0
        );
        const disc_amt = activeServices.reduce(
          (sum, item) => sum + (item.disc_amt || 0),
          0
        );
        const gst_amt = activeServices.reduce(
          (sum, item) => sum + (item.gst_amt || 0),
          0
        );
        const net_amt = activeServices.reduce(
          (sum, item) => sum + (item.net_amt || 0),
          0
        );
        const total_qty = activeServices.reduce(
          (sum, item) => sum + (item.quantity || 0),
          0
        );
        const rec_amt_1 = 0;
        const rec_amt_2 = 0; // adjust if needed
        const total_recpt = 0;
        const balance_amt = net_amt;
        // Update top-level fields
        ipdBill.total_amt = total_amt;
        ipdBill.disc_amt = disc_amt;
        ipdBill.gst_amt = gst_amt;
        ipdBill.net_amt = net_amt;
        ipdBill.total_qty = total_qty;
        ipdBill.rec_amt_1 = 0;
        ipdBill.rec_amt_2 = 0;
        ipdBill.total_recpt = 0;
        ipdBill.balance_amt = balance_amt < 0 ? 0 : balance_amt;
        await ipdBill.save();
      } else if (pay_mode === "CASH") {
        const total_amt = activeServices.reduce(
          (sum, item) => sum + (item.amount || 0),
          0
        );
        const disc_amt = activeServices.reduce(
          (sum, item) => sum + (item.disc_amt || 0),
          0
        );
        const gst_amt = activeServices.reduce(
          (sum, item) => sum + (item.gst_amt || 0),
          0
        );
        const net_amt = activeServices.reduce(
          (sum, item) => sum + (item.net_amt || 0),
          0
        );
        const total_qty = activeServices.reduce(
          (sum, item) => sum + (item.quantity || 0),
          0
        );
        const rec_amt_1 = 0;
        const rec_amt_2 = 0;
        const total_recpt = 0;
        const balance_amt = 0;
        ipdBill.total_amt = total_amt;
        ipdBill.disc_amt = disc_amt;
        ipdBill.gst_amt = gst_amt;
        ipdBill.net_amt = net_amt;
        ipdBill.total_qty = total_qty;
        ipdBill.rec_amt_1 = net_amt;
        ipdBill.rec_amt_2 = 0;
        ipdBill.total_recpt = net_amt;
        ipdBill.balance_amt = 0;
        await ipdBill.save();
      } else if (pay_mode === "Bank") {
        const total_amt = activeServices.reduce(
          (sum, item) => sum + (item.amount || 0),
          0
        );
        const disc_amt = activeServices.reduce(
          (sum, item) => sum + (item.disc_amt || 0),
          0
        );
        const gst_amt = activeServices.reduce(
          (sum, item) => sum + (item.gst_amt || 0),
          0
        );
        const net_amt = activeServices.reduce(
          (sum, item) => sum + (item.net_amt || 0),
          0
        );
        const total_qty = activeServices.reduce(
          (sum, item) => sum + (item.quantity || 0),
          0
        );
        const rec_amt_1 = 0;
        const rec_amt_2 = 0;
        const total_recpt = 0;
        const balance_amt = 0;
        ipdBill.total_amt = total_amt;
        ipdBill.disc_amt = disc_amt;
        ipdBill.gst_amt = gst_amt;
        ipdBill.net_amt = net_amt;
        ipdBill.total_qty = total_qty;
        ipdBill.rec_amt_1 = 0;
        ipdBill.rec_amt_2 = net_amt;
        ipdBill.total_recpt = net_amt;
        ipdBill.balance_amt = 0;
        await ipdBill.save();
      } else if (pay_mode === "Both") {
        const total_amt = activeServices.reduce(
          (sum, item) => sum + (item.amount || 0),
          0
        );
        const disc_amt = activeServices.reduce(
          (sum, item) => sum + (item.disc_amt || 0),
          0
        );
        const gst_amt = activeServices.reduce(
          (sum, item) => sum + (item.gst_amt || 0),
          0
        );
        const net_amt = activeServices.reduce(
          (sum, item) => sum + (item.net_amt || 0),
          0
        );
        const total_qty = activeServices.reduce(
          (sum, item) => sum + (item.quantity || 0),
          0
        );
        const rec_amt_1 = 0;
        const rec_amt_2 = 0;
        const total_recpt = 0;
        const balance_amt = 0;
        ipdBill.total_amt = total_amt;
        ipdBill.disc_amt = disc_amt;
        ipdBill.gst_amt = gst_amt;
        ipdBill.net_amt = net_amt;
        ipdBill.total_qty = total_qty;
        ipdBill.rec_amt_1 = net_amt / 2;
        ipdBill.rec_amt_2 = net_amt / 2;
        ipdBill.total_recpt = net_amt;
        ipdBill.balance_amt = 0;
        await ipdBill.save();
      }
    }
    return res.status(200).json({
      success: true,
      data: partialCancellation,
      message: updated
        ? "Partial cancellation created and IPD services updated."
        : "Partial cancellation created, but no matching IPD services found.",
    });
  } catch (err) {
    console.error("Error in Partial Cancellation:", err);
    return res.status(400).send("Failed to create Partial Cancellation");
  }
};

exports.getAllPartialCancellation = async (req, res) => {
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
        { cancellation_no: regex },
      ];
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skipCount = (pageNum - 1) * limitNum;

    const partialCancellation = await PartialCancellationModel.aggregate([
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
          from: "indoorservices",
          localField: "bill_no",
          foreignField: "bill_no",
          as: "indoorService",
        },
      },
      {
        $addFields: {
          indoorService: {
            $cond: [
              { $gt: [{ $size: "$indoorService" }, 0] },
              {
                date: { $arrayElemAt: ["$indoorService.date", 0] },
                pay_mode: { $arrayElemAt: ["$indoorService.pay_mode", 0] },
              },
              {},
            ],
          },
        },
      },
      {
        $lookup: {
          from: "opdbillings",
          localField: "bill_no",
          foreignField: "bill_no",
          as: "opdService",
        },
      },
      {
        $addFields: {
          opdService: {
            $cond: [
              { $gt: [{ $size: "$opdService" }, 0] },
              {
                date: { $arrayElemAt: ["$opdService.date", 0] },
                pay_mode: { $arrayElemAt: ["$opdService.pay_mode", 0] },
              },
              {},
            ],
          },
        },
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
        $lookup: {
          from: "authorities",
          localField: "authority",
          foreignField: "_id",
          as: "authority",
        },
      },
      {
        $unwind: { path: "$authority", preserveNullAndEmptyArrays: true },
      },
      {
        $lookup: {
          from: "reasonmasters",
          localField: "cancel_reason",
          foreignField: "_id",
          as: "cancel_reason",
        },
      },
      {
        $unwind: { path: "$cancel_reason", preserveNullAndEmptyArrays: true },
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

    const result = partialCancellation.map((bill) => ({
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
    res.status(400).send("Failed to fetch Partial Cancellation");
  }
};
