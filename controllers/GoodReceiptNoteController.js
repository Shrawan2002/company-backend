const GoodReceiptNote = require("../models/GoodReceiptNoteModel");
const StockMaster = require("../models/StockMasterModel");
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const mongoose = require("mongoose");
const os = require("os");

exports.createGoodReceiptNote = async (req, res) => {
  try {
    const { invoice_date,invoice_no, add_details = [], ...billDetails } = req.body;
    const deviceName = os.hostname();
    if (!Array.isArray(add_details)) {
      return res
        .status(400)
        .json({ success: false, message: "add_details must be an array" });
    }
      const existingNote = await GoodReceiptNote.findOne({ invoice_no });
    if (existingNote) {
      return res.status(400).json({
        success: false,
        message: "Invoice No. Already Exists",
      });
    }
    const updatedAddDetails = add_details.map((item) => {
      const rec_qty = item.rec_qty || 0;
      const packing = item.packing || 1;
      const conversion = item.conversion || 1;
      const total_qty = rec_qty * packing * conversion;
      const per_piece_rate = total_qty > 0 ? item.net_amt / total_qty : 0;
      return {
        ...item,
        total_qty,
        per_piece_rate,
        type:"Purchase",
      };
    });
        const VoucherSeries = await voucherSeries.findOne({
          voucher_type: "GOOD RECEIPT NOTE",
        });
        if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
          const { prefix, next_transaction_no, suffix } =
            VoucherSeries.add_details[0];
          if (
            prefix !== undefined &&
            next_transaction_no !== undefined &&
            suffix !== undefined
          ) {
            cnt = `${prefix}${next_transaction_no}${suffix}`;
          } else {
            console.log(
              "Required fields (prefix, next_transaction_no, suffix) are missing"
            );
          }
        } else {
          console.log("VoucherSeries.add_details is not properly structured");
        }
    const consignmentReceipt = await GoodReceiptNote.create({
      ...billDetails,
      invoice_no,
      add_details: updatedAddDetails,
      cnt,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    if (consignmentReceipt) {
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
      data: consignmentReceipt,
      message: "Good Receipt Note Created Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to  Create Good Receipt Note Created ");
  }
};

exports.getAllGoodReceiptNote = async (req, res) => {
  try {
    const { name, limit ,supplier} = req.query;
    const condition = {};
    if (name) {
      const regex = { $regex: name, $options: "i" };
      condition["$or"] = [{ cnt: regex }];
    }
      if (supplier) {
      condition["supplier"] = supplier;
    }
    
    let query = GoodReceiptNote.find(condition)
      .populate("location")
      .populate("supplier")
      .populate({
        path: "add_details.product",
        select: "main.name",
      });
    query = query.sort({ createdAt: -1 });
    if (limit) {
      const pageLimit = parseInt(limit);
      query = query.limit(pageLimit);
    }
    const data = await query;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelGoodReceiptNote = async (req, res) => {
  try {
    const { id } = req.params;
    await GoodReceiptNote.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Good Receipt Note");
  }
};

exports.deleteGoodReceiptNote = async (req, res) => {
  try {
    const { id } = req.params;
    await GoodReceiptNote.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Good Receipt Note");
  }
};


exports.updateGoodReceiptNote = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, cnt, add_details = [], ...updateData } = req.body;

    if (!Array.isArray(add_details)) {
      return res.status(400).json({
        success: false,
        message: "add_details must be an array",
      });
    }

    const updatedAddDetails = add_details.map((item) => {
      const rec_qty = item.rec_qty || 0;
      const packing = item.packing || 1;
      const conversion = item.conversion || 1;
      const total_qty = rec_qty * packing * conversion;
      const per_piece_rate = total_qty > 0 ? item.net_amt / total_qty : 0;
      return {
        ...item,
        total_qty,
        per_piece_rate,
      };
    });

    // Step 1: Update GoodReceiptNote
    const updatedGRN = await GoodReceiptNote.findByIdAndUpdate(
      id,
      {
        ...updateData,
        add_details: updatedAddDetails,  // Use computed add_details
        status: "active",
        updatedAt: new Date(),
        updatedByDevice,
      },
      { new: true }
    );

    if (!updatedGRN) {
      return res.status(404).json({
        success: false,
        message: "Failed to update Good Receipt Note",
      });
    }
    const grn = await GoodReceiptNote.findById(id);
    if (!grn) {
      return res.status(404).json({
        success: false,
        message: "Good Receipt Note not found",
      });
    }
    try {
      const stock = await StockMaster.findOne({ doc_no: cnt });
      if (stock) {
        const newProductDetails = grn.add_details.map(detail => ({
          product: detail.product,
          challan_no: cnt,
          inQty: detail.total_qty,
          outQty: 0,
          rate:detail.rate/detail.conversion,
          purRate: detail.rate/detail.conversion,
          saleRate: 0,
          purAmount: detail.amount,
          type: detail.type,
          batch_no: detail.batch_no,
          mfg_date: detail.mfg_date || null,
          exp_date: detail.exp_date,
          mrp: detail.mrp/detail.conversion,
          conversion: detail.conversion || 1,
          location: grn.location,
          supplier: grn.supplier,
          unit: detail.unit,
          gst: detail.gst,
          hsn_code: detail.hsn_code,
          saleAmount: detail.amount,
          bill_qty: detail.bill_qty,
          packing: detail.packing,
          createdBy: createdBy,
          CreatedByDevice: "erpserver",
          createdAt: new Date(),
          updatedBy: "Local",
          updatedAt: new Date(),
        }));

        await StockMaster.findByIdAndUpdate(
          stock._id,
          { $set: { productDetails: newProductDetails } },
          { new: true }
        );
      } else {
        console.warn(`StockMaster with doc_no ${cnt} not found. Skipping stock update.`);
      }
    } catch (stockErr) {
      console.error("Error updating StockMaster:", stockErr);
    }
    return res.status(200).json({
      success: true,
      message: "Good Receipt Note updated successfully",
      data: updatedGRN,
    });
  } catch (err) {
    console.error("Error updating Good Receipt Note:", err);
    return res.status(400).json({
      success: false,
      message: "Failed to update Good Receipt Note",
    });
  }
};




exports.Grndropdown = async (req, res) => {
  try {
    const data = await GoodReceiptNote.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "add_details supplier cnt createdAt _id location invoice_no"
    )
      .populate("location")
      .populate({
        path: "add_details.product",
        select: "main.name",
      })
      .populate("supplier")
      .lean();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.GrndropdownUnauthorised = async (req, res) => {
  try {
    const data = await GoodReceiptNote.find(
      {
        status: { $ne: "inactive" },
        in_stock_master: false,
      },
      "add_details supplier cnt createdAt _id location invoice_no type"
    )
      .populate("location")
      .populate({
        path: "add_details.product",
        select: "main.name",
      })
      .populate("supplier")
      .lean();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getGrnAddDetails = async (req, res) => {
  try {
    const grnData = await GoodReceiptNote.find(
      { status: { $ne: "inactive" } },
      "add_details supplier cnt createdAt _id location invoice_no"
    )
      .populate("location")
      .populate({
        path: "add_details.product",
        select: "main.name",
      })
      .populate("supplier")
      .lean();
    const stockMasterData = await StockMaster.find(
      {},
      "productDetails.batch_no"
    ).lean();

    const stockBatchNos = stockMasterData.flatMap((item) =>
      item.productDetails.map((detail) => detail.batch_no)
    );
    const simplifiedData = grnData.reduce(
      (
        acc,
        { add_details, cnt, supplier, location, createdAt, invoice_no, _id }
      ) => {
        const filteredDetails = add_details.filter(
          (detail) => !stockBatchNos.includes(detail.batch_no)
        );
        const flattenedDetails = filteredDetails.map((detail) => ({
          supplier,
          location,
          invoice_no,
          _id,
          cnt,
          createdAt,
          ...detail,
        }));

        return acc.concat(flattenedDetails);
      },
      []
    );

    res.status(200).json({
      success: true,
      data: simplifiedData,
    });
  } catch (err) {
    console.error("Error fetching add_details:", err);
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getAllGoodReceiptNoteSearchDetails = async (req, res) => {
  try {
    const { limit, name } = req.query;
    const filter = {};
    let sanitizedName = null;
    if (name) {
      sanitizedName = mongoose.Types.ObjectId.isValid(name)
        ? new mongoose.Types.ObjectId(name)
        : null;

      if (!sanitizedName) {
        return res.status(400).json({
          success: false,
          message: "Invalid ObjectId format for product.",
        });
      }
      filter["add_details.product"] = sanitizedName;
    }
    const parsedLimit = limit ? parseInt(limit) : null;
    let query = GoodReceiptNote.find(filter)
      .populate("location")
      .populate("supplier")
      .populate({
        path: "add_details.product",
        select: "main.name",
      });
    if (parsedLimit) {
      query = query.limit(parsedLimit);
    }
    const data = await query;
    const filteredData = data.map((grn) => {
      grn.add_details = grn.add_details.filter(
        (detail) =>
          detail.product &&
          detail.product._id.toString() === sanitizedName.toString()
      );
      return grn;
    });

    res.status(200).json({
      success: true,
      data: filteredData,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
