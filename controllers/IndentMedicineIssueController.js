const IndentMedicineIssueModel = require("../models/IndentMedicineIssueModel");
const StockMaster = require("../models/StockMasterModel");
const IndentRequisitionModel = require("../models/IndentRequisitionModel");
const mongoose = require("mongoose"); // Add mongoose import
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const os = require("os");

exports.createIndentMedicineIssue = async (req, res) => {
  try {
    const { location, productDetails, indent_no, ...billDetails } =
      req.body;
    const deviceName = os.hostname();
    const updatedAddDetails = productDetails.map((item) => {
      const qty = item.quantity || 0;
      const rate = item.rate || 0;
      const packing = parseFloat(item.packing || 1);
      const conversion = parseFloat(item.conversion || 1);
      const total_qty = qty * Number(packing) * conversion;
      const per_piece_rate = total_qty > 0 ? item.net_amt / total_qty : 0;
      const amount = qty * rate;
      return {
        ...item,
        total_qty,
        per_piece_rate,
        amount,
        type:"Indoor Medicine Issue"
      };
    });
    let issue_no;
    const VoucherSeries = await voucherSeries.findOne({
      voucher_type: "INDOOR MEDICINE ISSUE",
    });
    if (VoucherSeries?.add_details && VoucherSeries.add_details[0]) {
      const { prefix, next_transaction_no, suffix } =
        VoucherSeries.add_details[0];
      if (
        prefix !== undefined &&
        next_transaction_no !== undefined &&
        suffix !== undefined
      ) {
        issue_no = `${prefix}${next_transaction_no}${suffix}`;
      } else {
        console.log(
          "Required fields (prefix, next_transaction_no, suffix) are missing"
        );
      }
    } else {
      console.log("VoucherSeries.add_details is not properly structured");
    }
    const indentRequisition = await IndentRequisitionModel.findOne({
      indent_no: indent_no,
    });
    if (!indentRequisition) {
      return res.status(404).json({
        success: false,
        message: `Indent Requisition with indent_no: ${indent_no} not found`,
      });
    }


    for (const productDetail of productDetails) {
      const { batch_no } = productDetail;
      const itemName = productDetail.product || productDetail.medicine;
      const normalizedItemName = itemName.trim().toLowerCase();
      const batchNumber = batch_no;
      console.log(
        `Searching for item: ${normalizedItemName} with batch_no: ${batchNumber}`
      );
  
      let productId;
      if (mongoose.Types.ObjectId.isValid(normalizedItemName)) {
        productId = new mongoose.Types.ObjectId(normalizedItemName);
      } else {
        return res.status(400).json({
          success: false,
          message: `Invalid product identifier: ${normalizedItemName}`,
        });
      }
      const itemIndex = indentRequisition.items.findIndex(
        (item) =>
          item.medicine.toString() === productId.toString() 
      );
      if (itemIndex !== -1) {
        indentRequisition.items[itemIndex].indent_issued = true;
        await indentRequisition.save();
      } else {
        return res.status(404).json({
          success: false,
          message: `Medicine with batch number: ${batchNumber} not found in IndentRequisition items`,
        });
      }
    }

    indentRequisition.indent_done = true;
    await indentRequisition.save();
    const indentMedicineIssue = await IndentMedicineIssueModel.create({
      ...billDetails,
      indent_no,
      issue_no,
      productDetails,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
      productDetails:updatedAddDetails
    });

    if (indentMedicineIssue) {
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

    console.log(updatedAddDetails,"HELLO UPDATED ADD DETALS IS HERE ")
    const stockMasterData = {
      doc_no: indentMedicineIssue.issue_no,
      productDetails: updatedAddDetails.map((item) => ({
        product:
          item.product && item.medicine
            ? item.product
            : item.medicine,
        inQty: 0,
        outQty: item.quantity,
        purRate: 0,
        saleRate: item.rate,
        purAmount: 0,
        saleAmount: item.amount,
        type:item.type,
        challan_no: indentMedicineIssue.issue_no,
        batch_no:item.batch_no,
        unit: item.unit,
        packing: item.packing,
        conversion: item.conversion,
        exp_date: item.exp_date,
        mrp: item.mrp,
        gst: item.gst,
        sgst: item.sgst,
        cgst: item.cgst,
        igst: item.igst,
        taxable: item.taxable,
        net_amt: item.net_amt,
        CreatedByDevice: deviceName,
        status: "active",
        createdAt: new Date(),
        organisation: item.organisation,
      })),
      createdAt: new Date(),
      CreatedByDevice: deviceName,
      status: "active",
      organisation: billDetails.organisation,
    };

    // Create StockMaster
    await StockMaster.create(stockMasterData);

    res.status(200).json({
      success: true,
      data: indentMedicineIssue,
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({
      success: false,
      message: "Failed to create Indent Medicine Issue",
      error: err.message,
    });
  }
};

exports.getAllMedicineIssue = async (req, res) => {
  try {
    const data = await IndentMedicineIssueModel.aggregate([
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
          patient: { $arrayElemAt: ["$patientInfo", 0]},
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
          localField: "productDetails.medicine",
          foreignField: "_id",
          as: "medicineInfo",
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $project: {
          _id: 1,
          ipd_no: 1,
          uhid: 1,
          indent_no: 1,
          taxDetails:1,
          indent_type: 1,
          patient_type: 1,
          remarks: 1,
          ref_no: 1,
          issue_no: 1,
          issue_type: 1,
          indent_by: 1,
          date: 1,
          pay_mode: 1,
          total_amt: 1,
          indent_date: 1,
          authorize: 1,
          status: 1,
          createdAt: 1,
          dis_amount: 1,
          bill_amount: 1,
          recpt_1: 1,
          recpt_2: 1,
          cgst: 1,
          sgst: 1,
          total_recpt: 1,
          balance: 1,
          productDetails: {
            $map: {
              input: "$productDetails",
              as: "item",
              in: {
                medicine: "$$item.medicine",
                product: "$$item.product",
                batch_no: "$$item.batch_no",
                exp_date: "$$item.exp_date",
                quantity: "$$item.quantity",
                conversion: "$$item.conversion",
                packing: "$$item.packing",
                rate: "$$item.rate",
                amount: "$$item.amount",
                type: "$$item.type",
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
                productMasterDetails: {
                  name: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: "$productInfo",
                          as: "prodInfo",
                          cond: { $eq: ["$$prodInfo._id", "$$item.product"] },
                        },
                      },
                      0,
                    ],
                  },
                },
              },
            },
          },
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



exports.cancelRetalPos = async (req, res) => {
  try {
    const { id } = req.params;
    await RetailSalePOSModel.findByIdAndUpdate(id,{status:"inactive"});
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Retail Sale Pos");
  }
};

exports.deleteRetalPos = async (req, res) => {
  try {
    const { id } = req.params;
    await RetailSalePOSModel.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Retail Sale Pos");
  }
};

exports.updateIndentMedicineIssue = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const {
      productDetails = [],
      ledger,
      location,
      organisation,
      issue_no,
      indent_no,
      CreatedByDevice,
      createdBy,
      ...updateData
    } = req.body;

    if (!Array.isArray(productDetails)) {
      return res.status(400).json({ success: false, message: "Product Details must be an array" });
    }
    const updatedAddDetails = productDetails.map((item) => {
      const qty = item.quantity || 0;
      const rate = item.rate || 0;
      const packing = parseFloat(item.packing || 1);
      const conversion = parseFloat(item.conversion || 1);
      const total_qty = qty * Number(packing) * conversion;
      const per_piece_rate = total_qty > 0 ? item.net_amt / total_qty : 0;
      const amount = qty * rate;
      return {
        ...item,
        total_qty,
        per_piece_rate,
        amount,
        type:"Indoor Medicine Issue"
      };
    });

    const pos = await IndentMedicineIssueModel.findByIdAndUpdate(
      id,
      {
        ...updateData,
        indent_no,
        issue_no,
        productDetails,
        status: "active",
        CreatedByDevice: updatedByDevice,
        createdAt: new Date(),
        productDetails:updatedAddDetails
      },
      { new: true }
    );
    if (!pos) {
      return res.status(404).json({
        success: false,
        message: "Failed to update Retail Sale POS",
      });
    }
  const IndentMedicineIssue = await IndentMedicineIssueModel.findById(id);
  if (!IndentMedicineIssue) {
    return res.status(404).json({
      success: false,
      message: "RetailSale POS not found",
    });
  }
  const stock = await StockMaster.findOne({ doc_no:IndentMedicineIssue.issue_no });
  if (!stock) {
    return res.status(404).json({
      success: false,
      message: "StockMaster not found",
    });
  }
  const newProductDetails = updatedAddDetails.map(detail => ({
    product:
    detail.product && detail.medicine
      ? detail.product
      : detail.medicine,
  inQty: 0,
  outQty: detail.quantity,
  purRate: 0,
  saleRate: detail.rate,
  purAmount: 0,
  saleAmount: detail.amount,
  type:detail.type,
  challan_no: IndentMedicineIssue.issue_no,
  batch_no:detail.batch_no,
  unit: detail.unit,
  packing: detail.packing,
  conversion: detail.conversion,
  exp_date: detail.exp_date,
  mrp: detail.mrp,
  gst: detail.gst,
  sgst: detail.sgst,
  cgst: detail.cgst,
  igst: detail.igst,
  taxable: detail.taxable,
  net_amt: detail.net_amt,
  CreatedByDevice: updatedByDevice,
  status: "active",
  createdAt: new Date(),
  organisation: detail.organisation,
  }));
  const updatedStock = await StockMaster.findByIdAndUpdate(
    stock._id,
    {
      $set: {
        productDetails: newProductDetails,
        updatedAt: new Date(),
        updatedByDevice,
      }
    },
    { new: true }
  );
  if (!updatedStock) {
    return res.status(404).json({
      success: false,
      message: "Failed to update StockMaster",
    });
  }
    res.status(200).json({
      success: true,
      data: IndentMedicineIssue,
      message: "Retail Sale and StockMaster updated successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Retail Sale Pos");
  }
};
