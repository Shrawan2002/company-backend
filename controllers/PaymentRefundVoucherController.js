const PaymentRefundVoucherModel = require("../models/PaymentRefundVoucherModel");
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const os = require('os'); 

exports.getAllPaymentRefundVoucher = async (req, res) => {
  try {
    const { date,name } = req.query;
    const condition = {};
    if (date) {
      const conditionDate = new Date(date);
      condition.createdAt = {
        $gte: new Date(conditionDate.setHours(0, 0, 0, 0)),
        $lt: new Date(conditionDate.setHours(23, 59, 59, 59)),
      };
    }
    if (name) {
      const regex = { $regex: name, $options: "i" };
      condition["$or"] = [
        { "patient.first_name": regex },
        { "patient.uhid": regex },
        { ipd_no: regex }
      ];
    }
    const [data, [totalAmount]] = await Promise.all([
      PaymentRefundVoucherModel.aggregate([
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
        ? PaymentRefundVoucherModel.aggregate([
          { $match: condition },
          {
            $group: {
              _id: null,
              totalAmount: { $sum: "$amount" },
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
    res.status(400).send("Failed to load Payment Refund Voucher list");
  }
};

exports.createPaymentRefundVoucher = async (req, res) => {
  try {
    const deviceName = os.hostname();  
    let doc_no;
        const VoucherSeries = await voucherSeries.findOne({
          voucher_type: "REFUND VOUCHER",
        });
        if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
          const { prefix, next_transaction_no, suffix } =
            VoucherSeries.add_details[0];
          if (
            prefix !== undefined &&
            next_transaction_no !== undefined &&
            suffix !== undefined
          ) {
            doc_no = `${prefix}${next_transaction_no}${suffix}`;
          } else {
            console.log(
              "Required fields (prefix, next_transaction_no, suffix) are missing"
            );
          }
        } else {
          console.log("VoucherSeries.add_details is not properly structured");
        }
    const data = await PaymentRefundVoucherModel.create({
      ...req.body,
      doc_no,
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
    res.status(400).send("Failed to create Payment Refund Voucher");
  }
};

exports.updatePaymentRefundVoucher = async (req, res) => {
  try {
    const { id } = req.params;
    const  updatedByDevice = os.hostname();
    const data = req.body
    const { createdBy, organisation, CreatedByDevice, ...updateData } = req.body;
    delete data.doc_no;
    delete data.createdAt;
    const paymentRefundVoucher =
      await PaymentRefundVoucherModel.findByIdAndUpdate(id, {
        ...updateData,
        status: "active",
        updatedAt : new Date(),
        updatedByDevice
      },{new:true});
    res.status(200).json({
      success: true,
      data: {paymentRefundVoucher, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Payment Refund Voucher");
  }
};

exports.deletePaymentRefundVoucher = async (req, res) => {
  try {
    const { id } = req.params;
    await PaymentRefundVoucherModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res
      .status(200)
      .json({ success: true, data: { _id: id, status: "inactive" } });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Payment Refund Voucher");
  }
};

exports.getTodayPaymentRefundVoucherList = async (req, res) => {
  try {
    const totalAmount = await PaymentRefundVoucherModel.aggregate([
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "amount" },
        },
      },
    ]);
    res.status(200).json({
      success: true,
      data: totalAmount,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Fetch today's Payment Refund voucher list");
  }
};
