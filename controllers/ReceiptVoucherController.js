const ReceiptVoucherModel = require("../models/ReceiptVoucherModel");
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const os = require("os");
const { ageCalculator } = require("../utils/common");
const { ObjectId } = require("mongodb");

exports.getAllReceiptVouchers = async (req, res) => {
  try {
    const { date,name} = req.query;
    console.log(name,"HELLO ANME")
    const condition = {};
    if (date) {
      const conditionDate = new Date(date);
      condition.createdAt = {
        $gte: new Date(conditionDate.setHours(0, 0, 0, 0)),
        $lt: new Date(conditionDate.setHours(23, 59, 59, 59)),
      };
    }
    
    if (name) {
      const regex = { $regex: name, $options: "i"};
      condition["$or"] = [
        { "patient.first_name": regex },
        { "patient.uhid": regex },
        { ipd_no: regex }
      ];
    }

    const [data, [totalAmount]] = await Promise.all([
      ReceiptVoucherModel.aggregate([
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
            as: "patientRegisteration",
          },
        },
        {
          $addFields: {
            patient: { $arrayElemAt: ["$patientRegisteration", 0] },
          },
        },
        {
          $match: condition,
        },
      ]),
      date
        ? ReceiptVoucherModel.aggregate([
            { $match: condition },
            {
              $group: {
                _id: null,
                totalAmount: { $sum: "$received_amount" },
              },
            },
          ])
        : [null],
    ]);
    const result = data.map((voucher) => {
      const { patientRegisteration, indoorRegisteration, ...others } = voucher;
      const { uhid, first_name, last_name } = patientRegisteration;
      return { ...others, uhid, first_name, last_name };
    });
    res.status(200).json({
      success: true,
      data: { data: result, totalAmount: totalAmount?.totalAmount },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load Receipt Voucher list");
  }
};

exports.createReceiptVoucher = async (req, res) => {
  try {
    let receipt_no;
    const deviceName = os.hostname();
    const VoucherSeries = await voucherSeries.findOne({
      voucher_type: "RECEIPT VOUCHER",
    });
    if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
      const { prefix, next_transaction_no, suffix } =
        VoucherSeries.add_details[0];
      if (
        prefix !== undefined &&
        next_transaction_no !== undefined &&
        suffix !== undefined
      ) {
        receipt_no = `${prefix}${next_transaction_no}${suffix}`;
      } else {
        console.log(
          "Required fields (prefix, next_transaction_no, suffix) are missing"
        );
      }
    } else {
      console.log("VoucherSeries.add_details is not properly structured");
    }
    const data = await ReceiptVoucherModel.create({
      ...req.body,
      receipt_no,
      status: "active",
      CreatedByDevice: deviceName,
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
    console.log(err);
    res.status(400).send("Failed to create Receipt Voucher");
  }
};

exports.updateReceiptVoucher = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const data = req.body;
    delete data.receipt_no;
    delete data.createdAt;

    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const receiptVoucher = await ReceiptVoucherModel.findByIdAndUpdate(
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
      data: { receiptVoucher, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Receipt Voucher");
  }
};

exports.deleteReceiptVoucher = async (req, res) => {
  try {
    const { id } = req.params;
    await ReceiptVoucherModel.findByIdAndUpdate(id, { status: "inactive" });
    res
      .status(200)
      .json({ success: true, data: { _id: id, status: "inactive" } });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Receipt Voucher");
  }
};

exports.getTodayReceiptVoucherList = async (req, res) => {
  try {
    const totalAmount = await ReceiptVoucherModel.aggregate([
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "received_amount" },
        },
      },
    ]);
    res.status(200).json({
      success: true,
      data: totalAmount,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Fetch today's receipt voucher list");
  }
};



exports.getAllRecieptVoucherPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("IPD No (refId) not provided");

    const dataList = await ReceiptVoucherModel.aggregate([
      {
        $match: {
          ipd_no: refId,
          status: "active",
        },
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
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: { path: "$patient.department", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: { path: "$patient.consultant", preserveNullAndEmptyArrays: true } },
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
          from: "doctors",
          localField: "indoorRegisteration.consultant_detail.doctor",
          foreignField: "_id",
          as: "consultantDetail.doctor",
        },
      },
      { $unwind: { path: "$consultantDetail.doctor", preserveNullAndEmptyArrays: true } },
    ]);

    if (!dataList || dataList.length === 0) {
      return res.status(404).json({ success: false, message: "No data found for this IPD No" });
    }

    // Extract voucher-level data
    const vouchers = dataList.map(data => ({
      uhid: data.patient?.uhid || "-",
      patientName: `${data.patient?.name_suffix || ""} ${data.patient?.first_name || ""} ${data.patient?.last_name || ""}`.trim(),
      age: `${ageCalculator(data.patient?.dob) || 0}Y`,
      gender: data.patient?.gender || "-",
      mobile: data.patient?.address?.mobile || "-",
      address: data.patient?.address?.address || "-",
      ipd_no: data?.ipd_no || "-",
      dateTime: data?.createdAt || "-",
      department: data?.patient?.department?.department || "-",
      doctor: data?.patient?.consultant?.name || "-",
      sponsor: data?.patient?.sponsor?.name || "-",
      receipt_no: data?.receipt_no || "-",
      cash_bank: data?.cash_bank || "-",
      payment_mode: data?.payment_mode || "-",
      payment_type: data?.payment_type || "-",
      received_amount: data?.received_amount || "0",
      remarks: data?.remarks || "-",
      date: data?.date || "-",
      time: data?.time || "-",
      consultantDetail: data?.indoorRegisteration?.consultant_detail || [],
      consultant: {
        ...data?.consultantDetail,
        doctor: data?.consultantDetail?.doctor?.name || "-",
      },
    }));

    res.status(200).json({ success: true, data:vouchers});
  } catch (error) {
    console.error("Error fetching receipt vouchers:", error);
    res.status(400).json({ success: false, message: "Failed to get Receipt Voucher details" });
  }
};

