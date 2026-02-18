const InvPatientReceiptVoucher = require("../models/InvPatientReceiptVoucherModel");
const RetailSalePosModel = require("../models/RetailSalePosModel");
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const os = require("os");

exports.createPatientReceiptVoucher = async (req, res) => {
  try {

    let receipt_no
    const deviceName = os.hostname();
const VoucherSeries = await voucherSeries.findOne({
      voucher_type: "PATIENT RECEIPT VOUCHER",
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
    const data = await InvPatientReceiptVoucher.create({
      ...req.body,
      receipt_no,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    if(data){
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

exports.getAllPatientReceiptVoucher = async (req, res) => {
  const { uhid } = req.query;
  try {
    let data;
    if (uhid) {
      data = await InvPatientReceiptVoucher.find({
        uhid: { $regex: new RegExp(uhid, 'i') }
      }, "-__v").sort({ createdAt: -1 });  
    } else {
      data = await InvPatientReceiptVoucher.find({}, "-__v").sort({ createdAt: -1 }); 
    }
    res.status(200).json({
      success: true,
      data:data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};



exports.updatePatientReceiptVoucher = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const data = req.body;
    delete data.receipt_no;
    delete data.createdAt;

    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const receiptVoucher = await InvPatientReceiptVoucher.findByIdAndUpdate(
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

exports.deletePatientReceiptVoucher = async (req, res) => {
  try {
    const { id } = req.params;
    await InvPatientReceiptVoucher.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res
      .status(200)
      .json({ success: true, data: { _id: id, status: "inactive" } });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Receipt Voucher");
  }
};

exports.getTodayPatientReceiptVoucherList = async (req, res) => {
  try {
    const totalAmount = await InvPatientReceiptVoucher.aggregate([
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "rec_amt" },
        },
      },
    ]);
    res.status(200).json({
      success: true,
      data: totalAmount,
    });
  } catch (err) {
    console.log(err);
    res
      .status(400)
      .send("Failed to Fetch today's Patient receipt voucher list");
  }
};

exports.getTotalPatientBalance = async (req, res) => {
  const { uhid } = req.params;
  try {
    const totalBalanceData = await RetailSalePosModel.aggregate([
      {
        $match: {
          uhid: uhid,
          status: "active",
          pay_mode: "Credit",
        },
      },
      {
        $group: {
          _id: null,
          totalBalance: { $sum: "$balance" },
        },
      },
    ]);
    const totalBalance =
      totalBalanceData.length > 0 ? totalBalanceData[0].totalBalance : 0;
    const totalReceiptData = await InvPatientReceiptVoucher.aggregate([
      {
        $match: {
          uhid: uhid,
        },
      },
      {
        $group: {
          _id: null,
          totalReceipt: { $sum: "$rec_amt" },
        },
      },
    ]);
    const totalReceipt =
      totalReceiptData.length > 0 ? totalReceiptData[0].totalReceipt : 0;
    const finalBalance = totalBalance - totalReceipt;
    res.status(200).json({
      success: true,
      data: finalBalance,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Fetch the total balance for the patient");
  }
};
