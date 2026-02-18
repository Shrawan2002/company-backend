const RetailSaleReturnModel = require("../models/RetailSaleReturnModel");
const StockMaster = require("../models/StockMasterModel");
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const os = require("os");

exports.createRetailSaleReturn = async (req, res) => {
  try {
    const { account, location, productDetails, pay_mode, ...billDetails } =
      req.body;
    let ret_no;
    const deviceName = os.hostname();
    const updatedAddDetails = productDetails.map((item) => {
      const qty = item.Return_Qty || 0;
      const packing = parseFloat(item.packing || 1);
      const conversion = parseFloat(item.conversion || 1);
      const total_qty = qty * packing * conversion;
      const per_piece_rate = total_qty > 0 ? item.net_amt / total_qty : 0;
      return {
        ...item,
        total_qty,
        per_piece_rate,
      };
    });
    const VoucherSeries = await voucherSeries.findOne({
      voucher_type: "RETAIL RETURN",
    });
    if (VoucherSeries?.add_details && VoucherSeries.add_details[0]) {
      const { prefix, next_transaction_no, suffix } =
        VoucherSeries.add_details[0];
      if (
        prefix !== undefined &&
        next_transaction_no !== undefined &&
        suffix !== undefined
      ) {
        ret_no = `${prefix}${next_transaction_no}${suffix}`;
      } else {
        console.log(
          "Required fields (prefix, next_transaction_no, suffix) are missing"
        );
      }
    } else {
      console.log("VoucherSeries.add_details is not properly structured");
    }
    // Create the retail sale return record
    const retailsale = await RetailSaleReturnModel.create({
      ...billDetails,
      location,
      account,
      ret_no,
      pay_mode,
      productDetails: updatedAddDetails,
      CreatedByDevice: deviceName,
      status: "active",
      createdAt: new Date(),
    });

    if (retailsale) {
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

    const stockMasterData = {
      doc_no: retailsale.ret_no,
      productDetails: updatedAddDetails.map((item) => ({
        product: item.product,
        inQty: item.Return_Qty,
        outQty: 0,
        purRate: 0,
        saleRate: item.rate,
        purAmount: 0,
        saleAmount: item.amount,
        type: "Retail Return",
        challan_no: retailsale.ret_no,
        batch_no: item.batch_no,
        unit: item.unit,
        packing: item.packing,
        conversion: item.conversion,
        exp_date: item.exp_date,
        supplier: account,
        location: location,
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
    await StockMaster.create(stockMasterData);
    // Return a successful response
    res.status(200).json({
      success: true,
      data: retailsale,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Retail Sale Return");
  }
};

exports.getAllRetailSaleReturn = async (req, res) => {
  try {
    const { name } = req.query;
    const condition = {};
    if (name) {
      condition["ret_no"] = { $regex: name, $options: "i" };
    }
    let query = RetailSaleReturnModel.find(condition)
    .populate("location")
    .populate("productDetails.product")
    .populate("account");
    if (!name) {
      query = query;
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

exports.cancelRetailSaleReturn = async (req, res) => {
  try {
    const { id } = req.params;
    await RetailSaleReturnModel.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Retail Sale Return");
  }
};

exports.deleteRetailSaleReturn = async (req, res) => {
  try {
    const { id } = req.params;
    await RetailSaleReturnModel.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Retail Sale Return");
  }
};

exports.updateRetailSaleReturn = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const {
      productDetails = [],
      account,
      location,
      organisation,
      ret_no,
      CreatedByDevice,
      createdBy,
      ...updateData
    } = req.body;
    if (!Array.isArray(productDetails)) {
      return res
        .status(400)
        .json({ success: false, message: "Product Details must be an array" });
    }
    const updatedAddDetails = productDetails.map((item) => {
      const qty = item.Return_Qty || 0;
      const packing = parseFloat(item.packing || 1);
      const conversion = parseFloat(item.conversion || 1);
      const total_qty = qty * packing * conversion;
      const per_piece_rate = total_qty > 0 ? item.net_amt / total_qty : 0;
      return {
        ...item,
        total_qty,
        per_piece_rate,
      };
    });
    const pos = await RetailSaleReturnModel.findByIdAndUpdate(
      id,
      {
        ...updateData,
        account,
        location,
        productDetails: updatedAddDetails,
        status: "active",
        updatedAt: new Date(),
        updatedByDevice,
      },
      { new: true }
    );
    if (!pos) {
      return res.status(404).json({
        success: false,
        message: "Failed to update Retail Sale POS",
      });
    }
    const RetailSalePos = await RetailSaleReturnModel.findById(id);
    if (!RetailSalePos) {
      return res.status(404).json({
        success: false,
        message: "RetailSale Return not found",
      });
    }
    const stock = await StockMaster.findOne({ doc_no: RetailSalePos.ret_no });
    if (!stock) {
      return res.status(404).json({
        success: false,
        message: "StockMaster not found",
      });
    }
    const newProductDetails = updatedAddDetails.map((detail) => ({
      product: detail.product,
      inQty: detail.Return_Qty,
      outQty: 0,
      purRate: 0,
      saleRate: detail.rate,
      purAmount: 0,
      saleAmount: detail.amount,
      type: "Retail Return",
      batch_no: detail.batch_no,
      mfg_date: detail.mfg_date || null,
      exp_date: detail.exp_date,
      mrp: detail.mrp,
      conversion: detail.conversion || 1,
      location: RetailSalePos.location,
      supplier: RetailSalePos.ledger,
      unit: detail.unit,
      gst: detail.gst,
      hsn_code: detail.hsn_code,
      bill_qty: detail.bill_qty,
      packing: detail.packing,
      challan_no: RetailSalePos.inv_no,
      net_amt: detail.net_amt,
      taxable: detail.taxable,
      cgst: detail.cgst,
      sgst: detail.sgst,
      igst: detail.igst,
      organisation: organisation,
      CreatedByDevice: updatedByDevice,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: "active",
    }));
    const updatedStock = await StockMaster.findByIdAndUpdate(
      stock._id,
      {
        $set: {
          productDetails: newProductDetails,
          updatedAt: new Date(),
          updatedByDevice,
        },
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
      data: RetailSalePos,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Retail Sale Return");
  }
};
