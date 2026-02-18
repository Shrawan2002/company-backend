const mongoose = require("mongoose"); // Import mongoose for ObjectId conversion
const ConsignmentReturn = require("../models/ConsignmentReturnModel");
const StockMaster = require("../models/StockMasterModel");
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const os = require("os");

exports.createConsignmentReturn = async (req, res) => {
  try {
    const { add_details = [],return_to_supplier,location, ...billDetails } = req.body;
    const deviceName = os.hostname();
    if (!Array.isArray(add_details)) {
      return res.status(400).json({ success: false, message: "add_details must be an array" });
    }
    const updatedAddDetails = add_details.map((item) => {
      const rqty = item.rqty || 0;
      const packing = parseFloat(item.packing || 1);
      const conversion = parseFloat(item.conversion || 1);
      const total_qty = rqty * packing * conversion;
      const per_piece_rate = total_qty > 0 ? item.net_amt / total_qty : 0;
      return {
        ...item,
        total_qty,
        per_piece_rate,
      };
    });
        const VoucherSeries = await voucherSeries.findOne({
          voucher_type: "CONSIGNMENT RETURN",
        });
        if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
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
    // Create ConsignmentReturn
    const consignmentReturn = await ConsignmentReturn.create({
      ...billDetails,
      ret_no,
      return_to_supplier,
      location,
      add_details: updatedAddDetails,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });

    if (consignmentReturn) {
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
    // Prepare StockMaster entries
    const stockMasterData = {
      doc_no:consignmentReturn.ret_no,
      productDetails: updatedAddDetails.map((item) => ({
        product: item.product,
        inQty: 0,
        outQty: item.total_qty,
        purRate: item.rate/item.conversion,
        saleRate: 0,
        purAmount: item.amount,
        saleAmount: 0,
        type: "Consignment Return",
        challan_no: consignmentReturn.ret_no,
        cnt_no :item.cnt_no,
        batch_no: item.batch_no,
        unit: item.unit,
        packing: item.packing,
        conversion: item.conversion,
        exp_date:item.exp_date,
        supplier:return_to_supplier,
        location:location,
        mrp: item.mrp/item.conversion,
        gst: item.gst,
        sgst: item.sgst,
        cgst: item.cgst,
        igst: item.igst,
        taxable: item.taxable,
        net_amt: item.net_amt,
        CreatedByDevice: deviceName,
        status: "active",
        createdAt: new Date(),
        organisation: item.organisation
      })),
      createdAt: new Date(),
      CreatedByDevice: deviceName,
      status: "active",
      organisation: billDetails.organisation 
    };

    // Create StockMaster
    await StockMaster.create(stockMasterData);

    res.status(200).json({
      success: true,
      data: consignmentReturn,
      message: "Consignment Return and StockMaster created successfully",
    });
  } catch (err) {
    console.error("Error creating consignment return:", err);
    res.status(400).send("Failed to create Consignment Return");
  }
};

exports.getAllConsignmentReturn = async (req, res) => {
  const {name } = req.query 
  try {
    const filter = {}
   if (name) {
      filter.ret_no = { $regex: name, $options: 'i' };
    }
    const data = await ConsignmentReturn.find(filter, "-__v")
      .populate("location")
      .populate("supplier")
      .populate({
        path: "add_details.product",
        select: "main.name",
      });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelConsignmentReturn = async (req, res) => {
  try {
    const { id } = req.params;
    await ConsignmentReturn.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Consignment Return");
  }
};

exports.deleteConsignmentReturn = async (req, res) => {
  try {
    const { id } = req.params;
    await ConsignmentReturn.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Consignment Return");
  }
};

exports.updateConsignmentReturn = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const {
      add_details = [],
      return_to_supplier,
      location,
      organisation,
      ret_no,
      CreatedByDevice,
      createdBy,
      ...updateData
    } = req.body;
    if (!Array.isArray(add_details)) {
      return res.status(400).json({ success: false, message: "add_details must be an array" });
    }
    const updatedAddDetails = add_details.map((item) => {
      const rqty = item.rqty || 0;
      const packing = parseFloat(item.packing || 1);
      const conversion = parseFloat(item.conversion || 1);
      const total_qty = rqty * packing * conversion;
      const per_piece_rate = total_qty > 0 ? item.net_amt / total_qty : 0;
      return {
        ...item,
        total_qty,
        per_piece_rate,
      };
    });
    const updateConsignmentReturn = await ConsignmentReturn.findByIdAndUpdate(
      id,
      {
        ...updateData,
        return_to_supplier,
        location,
        add_details: updatedAddDetails,
        status: "active",
        updatedAt: new Date(),
        updatedByDevice,
      },
      { new: true }
    );
    if (!updateConsignmentReturn) {
      return res.status(404).json({
        success: false,
        message: "Failed to update Consignment Return",
      });
    }
    const consignmentReturn = await ConsignmentReturn.findById(id);
    if (!consignmentReturn) {
      return res.status(404).json({
        success: false,
        message: "Consignment Return not found",
      });
    }
    const stock = await StockMaster.findOne({ doc_no: consignmentReturn.ret_no });
    if (!stock) {
      return res.status(404).json({
        success: false,
        message: "StockMaster not found",
      });
    }
    const newProductDetails = updatedAddDetails.map(detail => ({
      product: detail.product,
      inQty: 0,
      outQty: detail.total_qty,
      purRate: detail.rate/detail.conversion,
      saleRate: 0,
      purAmount: detail.amount,
      saleAmount: 0,
      type: "Consignment Return",
      batch_no: detail.batch_no,
      mfg_date: detail.mfg_date || null,
      exp_date: detail.exp_date,
      mrp: detail.mrp/detail.conversion,
      conversion: detail.conversion || 1,
      location: consignmentReturn.location,
      supplier: consignmentReturn.return_to_supplier,
      unit: detail.unit,
      gst: detail.gst,
      hsn_code: detail.hsn_code,
      bill_qty: detail.bill_qty,
      packing: detail.packing,
      challan_no: consignmentReturn.ret_no,
      cnt_no:detail.cnt_no,
      net_amt:detail.net_amt,
      taxable: detail.taxable,
      cgst: detail.cgst,
      sgst: detail.sgst,
      igst: detail.igst,
      organisation: organisation,
      CreatedByDevice: updatedByDevice,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: "active"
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
      data: consignmentReturn,
      message: "Consignment Return and StockMaster updated successfully",
    });
  } catch (err) {
    console.error("Error updating consignment return:", err);
    res.status(400).send("Failed to update Consignment Return");
  }
};




exports.ConsignmentReturndropdown = async (req, res) => {
  try {
    const data = await ConsignmentReturn.find(
      { status: { $nin: ["inactive", "deleted"]}},
      "-__v"
    );
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
