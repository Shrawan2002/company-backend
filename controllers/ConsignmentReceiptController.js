const ConsignmentReceipt = require("../models/ConsignmentReceiptModel");
const stockMaster = require("../models/StockMasterModel");
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const mongoose = require("mongoose");
const os = require("os");

exports.createConsignmentReceipt = async (req, res) => {
  try {
    const { invoice_date, add_details = [], ...billDetails } = req.body;
    const deviceName = os.hostname();
    if (!Array.isArray(add_details)) {
      return res
        .status(400)
        .json({ success: false, message: "add_details must be an array" });
    }
    const updatedAddDetails = add_details.map((item) => {
      const rec_qty = item.rec_qty || 1;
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
    const VoucherSeries = await voucherSeries.findOne({
      voucher_type: "CONSIGNMENT RECEIPT",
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
    const consignmentReceipt = await ConsignmentReceipt.create({
      ...billDetails,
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
          console.log("next_transaction_no not found in add_details");
        }
      } else {
        console.log("VoucherSeries.add_details is not properly structured");
      }
    }
    res.status(200).json({
      success: true,
      data: consignmentReceipt,
      message: "Consignment Receipt Created Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Create Consignment Receipt");
  }
};

exports.getAllConsignmentReceipt = async (req, res) => {
  try {
    const { name, limit } = req.query;
    const condition = {};
    if (name) {
      const regex = { $regex: name, $options: "i" };
      condition["$or"] = [{ cnt: regex }];
    }
    let query = ConsignmentReceipt.find(condition)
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
    // Execute the query and get the data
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

exports.cancelConsignmentReceipt = async (req, res) => {
  try {
    const { id } = req.params;
    await ConsignmentReceipt.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Consignment Receipt");
  }
};

exports.deleteConsignmentReceipt = async (req, res) => {
  try {
    const { id } = req.params;
    await ConsignmentReceipt.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Consignment Receipt");
  }
};

exports.updateConsignmentReceipt = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation,cnt, CreatedByDevice,add_details = [], ...updateData } =
      req.body;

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


    const updateConsignment = await ConsignmentReceipt.findByIdAndUpdate(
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
    if (!updateConsignment) {
      return res.status(404).json({
        success: false,
        message: "Failed to update Consignment Receipt",
      });
    }
  const consignment = await ConsignmentReceipt.findById(id);
  if (!consignment) {
    return res.status(404).json({
      success: false,
      message: "Consignment not found",
    });
  }

  try{
      const stock = await stockMaster.findOne({ doc_no: cnt });
      if(stock){
      const newProductDetails = consignment.add_details.map(detail => {
    return {
      product: detail.product,
      inQty: detail.total_qty,
      outQty: 0,
      purRate: detail.rate/detail.conversion,
      saleRate: 0,
      purAmount: detail.amount,
      type: detail.type,
      batch_no: detail.batch_no,
      mfg_date: detail.mfg_date || null,
      exp_date: detail.exp_date,
      mrp: detail.mrp/detail.conversion,
      conversion: detail.conversion || 1,
      location: consignment.location,
      supplier: consignment.supplier,
      unit: detail.unit,
      gst: detail.gst,
      hsn_code: detail.hsn_code,
      saleAmount: detail.amount,
      bill_qty: detail.bill_qty,
      packing: detail.packing,
      challan_no :cnt,
      createdAt: new Date(),
      updatedAt: new Date(),
    }});
       await stockMaster.findByIdAndUpdate(
         stock._id,
         { $set: { productDetails: newProductDetails } },
         { new: true }
       );
}else{
    console.warn(`StockMaster with doc_no ${cnt} not found. Skipping stock update.`);
}
  }catch(error){
  console.error("Error updating StockMaster:", error);
  }
    res.status(200).json({
      success: true,
      data: updateConsignment,
    });
  } catch (err) {
    console.log(err);
       return res.status(400).json({
      success: false,
      message: "Failed to update Consignment Receipt",
    });
  }
};


exports.Consignmentdropdown = async (req, res) => {
  try {
    const data = await ConsignmentReceipt.find(
      (
        { status: { $nin: ["inactive", "deleted"] } },
        "-__v"
      ),
      "add_details supplier cnt createdAt _id location"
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

exports.ConsignmentdropdownUnAuthorise = async (req, res) => {
  try {
    const data = await ConsignmentReceipt.find(
      { status: { $ne: "inactive" }, in_stock_master: false },
      "add_details supplier cnt createdAt _id location"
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

exports.getConsignmentAddDetails = async (req, res) => {
  try {
    const consignmentData = await ConsignmentReceipt.find(
      { status: { $ne: "inactive" } },
      "add_details supplier cnt createdAt _id location"
    )
      .populate("location")
      .populate({
        path: "add_details.product",
        select: "main.name",
      })
      .populate("supplier")
      .lean();
    const stockMasterData = await stockMaster
      .find({}, "productDetails.batch_no")
      .lean();
    const stockBatchNos = stockMasterData.flatMap((item) =>
      item.productDetails.map((detail) => detail.batch_no)
    );
    const simplifiedData = consignmentData.reduce(
      (acc, { add_details, cnt, supplier, location, createdAt, _id }) => {
        const filteredDetails = add_details.filter(
          (detail) => !stockBatchNos.includes(detail.batch_no)
        );
        const flattenedDetails = filteredDetails.map((detail) => ({
          supplier,
          location,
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

exports.getAllConsignmentReceiptNoteSearchDetails = async (req, res) => {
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
    let query = ConsignmentReceipt.find(filter)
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


exports.getSupplierConsignmentReceipt = async (req, res) => {
  try {
    const { supplier, limit, cnt_no, cnt_date, invoice_no } = req.query;
    const condition = {
      in_stock_master: true,
    };
    if (supplier) {
      condition.supplier = supplier;
    }
    if (cnt_no) {
      condition.cnt = cnt_no;
    }
    if (invoice_no) {
      condition.invoice_no = invoice_no;
    }
    if (cnt_date) {
      const date = new Date(cnt_date);
      const nextDate = new Date(date);
      nextDate.setDate(date.getDate() + 1);
      condition.cnt_date = {
        $gte: date,
        $lt: nextDate,
      };
    }

    // STEP 1: Get all used consignment numbers from StockMaster
    const usedConsignmentNos = await stockMaster.aggregate([
      { $unwind: "$productDetails" },
      {
        $group: {
          _id: null,
          consignmentNos: { $addToSet: "$productDetails.consignment_no" },
        },
      },
    ]);

    const excludedConsignments = usedConsignmentNos[0]?.consignmentNos || [];

    // STEP 2: Add exclusion condition
    condition.cnt = { ...condition.cnt, $nin: excludedConsignments };

    let query = ConsignmentReceipt.find(condition)
      .populate("location")
      .populate("supplier")
      .populate({
        path: "add_details.product",
        select: "main.name",
      })
      .sort({ createdAt: -1 });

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
    console.error(err);
    res.status(400).send(err.message);
  }
};


