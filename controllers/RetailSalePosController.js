const RetailSalePOSModel = require("../models/RetailSalePosModel");
const RetailSaleReturnModel = require("../models/RetailSaleReturnModel")
const StockMaster = require("../models/StockMasterModel");
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const PharmacyProductMasters = require("../models/PharmacyProductMasterModel")
const os = require("os");

exports.createRetailSalePOS = async (req, res) => {
  try {
    const { location, productDetails,ledger, ...billDetails } = req.body;
    const deviceName = os.hostname();
    
    const updatedAddDetails = productDetails.map((item) => {
      const qty = item.bill_qty || 0;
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

    let inv_no;
    const VoucherSeries = await voucherSeries.findOne({
      voucher_type: "RETAIL SALE POS",
    });

    if (VoucherSeries?.add_details && VoucherSeries.add_details[0]) {
      const { prefix, next_transaction_no, suffix } = VoucherSeries.add_details[0];
      if (
        prefix !== undefined &&
        next_transaction_no !== undefined &&
        suffix !== undefined
      ) {
        inv_no = `${prefix}${next_transaction_no}${suffix}`;
      } else {
        console.log("Required fields (prefix, next_transaction_no, suffix) are missing");
      }
    } else {
      console.log("VoucherSeries.add_details is not properly structured");
    }

    // Proceed to create the RetailSalePOS (no stock update here)
    const retailsale = await RetailSalePOSModel.create({
      ...billDetails,
      productDetails:updatedAddDetails,
      ledger,
      inv_no,
      location,
      status: "active",
      CreatedByDevice: deviceName,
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
          doc_no:retailsale.inv_no,
          productDetails: updatedAddDetails.map((item) => ({
            product: item.product,
            inQty:0,
            outQty: item.bill_qty,
            purRate: 0,
            saleRate: item.rate,
            purAmount: 0,
            saleAmount: item.amount,
            type: "Retail Sale",
            challan_no: retailsale.inv_no,
            batch_no: item.batch_no,
            unit: item.unit,
            packing: item.packing,
            conversion: item.conversion,
            exp_date:item.exp_date,
            supplier:ledger,
            location:location,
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
      data: retailsale,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Retail Sale POS");
  }
};


exports.getAllRetailPos = async (req, res) => {
  try {
    const { name } = req.query;
    const condition = {};
  if (name) {
      condition["$or"] = [
        { inv_no: { $regex: name, $options: "i" } },
        { patient_name: { $regex: name, $options: "i" } }
      ];
    }
    let query = RetailSalePOSModel.find(condition)
      .populate("location")
      .populate("productDetails.product")
      .populate("ledger")
      .limit(10)
      .sort({createdAt:-1})
      if (!name) {
        query = query;
      }
     const data = await query;
    res.status(200).json({
      success: true,
      data:data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelRetalPos = async (req, res) => {
  try {
    const { id } = req.params;
    await RetailSalePOSModel.findByIdAndUpdate(id, { status: "inactive" });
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

exports.updateRetailSalePos = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const {
      productDetails = [],
      ledger,
      location,
      organisation,
      inv_no,
      CreatedByDevice,
      createdBy,
      ...updateData
    } = req.body;
    if (!Array.isArray(productDetails)) {
      return res.status(400).json({ success: false, message: "Product Details must be an array" });
    }
    const updatedAddDetails = productDetails.map((item) => {
      const qty = item.bill_qty || 0;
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
    const pos = await RetailSalePOSModel.findByIdAndUpdate(
      id,
      {
        ...updateData,
        ledger,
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
  const RetailSalePos = await RetailSalePOSModel.findById(id);
  if (!RetailSalePos) {
    return res.status(404).json({
      success: false,
      message: "RetailSale POS not found",
    });
  }
      const stock = await StockMaster.findOne({ doc_no:RetailSalePos.inv_no });
      if (!stock) {
        return res.status(404).json({
          success: false,
          message: "StockMaster not found",
        });
      }
      const newProductDetails = updatedAddDetails.map(detail => ({
        product: detail.product,
        inQty: 0,
        outQty: detail.bill_qty,
        purRate: 0,
        saleRate: detail.rate,
        purAmount: 0,
        saleAmount: detail.amount,
        type: "Retail Sale",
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
      data: RetailSalePos,
      message: "Retail Sale and StockMaster updated successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Retail Sale Pos");
  }
};


exports.getAllRetailOpdCredit = async (req, res) => {
  try {
    const { uhid } = req.query;
    let matchCondition = {
      sale_mode: "OPD",
      pay_mode: "Credit",
    };
    if (uhid) {
      matchCondition.uhid = { $regex: new RegExp(uhid, "i") };
    }
    const data = await RetailSalePOSModel.aggregate([
      {
        $match: matchCondition,
      },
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
        $group: {
          _id: "$uhid",
          mobile_no :{$first:"$patient.address.mobile"},
          uhid: { $first: "$uhid" },
          ipd_no: { $first: "$ipd_no" },
          patient_name: { $first: "$patient_name" },
          inv_no: { $first: "$inv_no" },
          product_type: { $first: "$product_type" },
          sale_mode: { $first: "$sale_mode" },
          createdAt: { $first: "$createdAt" },
          ledger: { $first: "$ledger" },
          status: { $first: "$status" },
          createdBy: { $first: "$createdBy" },
          organisation: { $first: "$organisation" },
          CreatedByDevice: { $first: "$CreatedByDevice" },
        },
      },
      {
        $lookup: {
          from: "locations",
          localField: "ledger",
          foreignField: "_id",
          as: "location",
        },
      },
      {
        $lookup: {
          from: "products",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productDetails.product",
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllRetailIpdCredit = async (req, res) => {
  try {
    const { uhid } = req.query;
    let matchCondition = {
      sale_mode: "IPD",
      pay_mode: "Credit",
    };
    if (uhid) {
      matchCondition.uhid = { $regex: new RegExp(uhid, "i") };
    }
    const data = await RetailSalePOSModel.aggregate([
      {
        $match: matchCondition,
      },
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
        $group: {
          _id: "$uhid",
          mobile_no :{$first:"$patient.address.mobile"},
          uhid: { $first: "$uhid" },
          ipd_no: { $first: "$ipd_no" },
          patient_name: { $first: "$patient_name" },
          inv_no: { $first: "$inv_no" },
          product_type: { $first: "$product_type" },
          sale_mode: { $first: "$sale_mode" },
          createdAt: { $first: "$createdAt" },
          ledger: { $first: "$ledger" },
          status: { $first: "$status" },
          createdBy: { $first: "$createdBy" },
          organisation: { $first: "$organisation" },
          CreatedByDevice: { $first: "$CreatedByDevice" },
        },
      },
      {
        $lookup: {
          from: "locations",
          localField: "ledger",
          foreignField: "_id",
          as: "location",
        },
      },
      {
        $lookup: {
          from: "products",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productDetails.product",
        },
      },
    ]);
console.log(data,"HELLO DATA ")
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


exports.getPendingBillQty = async (req, res) => {
  try {
    const { bill_no } = req.query;
    if (!bill_no) {
      return res.status(400).json({ message: "bill_no is required" });
    }

    // Fetch POS bill
    const posBill = await RetailSalePOSModel.findOne({ inv_no: bill_no });
    if (!posBill) {
      return res.status(404).json({ message: "POS bill not found" });
    }

    // Fetch all return bills related to this POS bill
    const returnBills = await RetailSaleReturnModel.find({ retail_no: bill_no });

    // Prepare product IDs from posBill
    const productIds = posBill.productDetails.map(p => p.product);

    // Fetch product names from pharmacyproductmasters
    const productMasterDocs = await PharmacyProductMasters.find({
      _id: { $in: productIds }
    }).select('_id main.name');

    // Map product ID to product name for quick lookup
    const productNameMap = {};
    productMasterDocs.forEach(doc => {
      productNameMap[doc._id.toString()] = doc.main?.name || "";
    });

    // Calculate total return quantity per product
    const returnQtyMap = {};
    returnBills.forEach(returnBill => {
      returnBill.productDetails.forEach(retProd => {
        const prodId = retProd.product.toString();
        const returnQty = retProd.Return_Qty || 0;
        if (!returnQtyMap[prodId]) {
          returnQtyMap[prodId] = 0;
        }
        returnQtyMap[prodId] += returnQty;
      });
    });

    // Update product details with returned and remaining quantities
    const updatedProductDetails = posBill.productDetails
      .map(posProduct => {
        const prodId = posProduct.product.toString();
        const returnQty = returnQtyMap[prodId] || 0;
        const remainingQty = posProduct.bill_qty - returnQty;

        // Only include products with remaining_qty > 0
        if (remainingQty > 0) {
          return {
            ...posProduct.toObject(),
            returned_qty: returnQty,
            remaining_qty: remainingQty,
            inv_no: posBill.inv_no,
            product_name: productNameMap[prodId] || "Unknown"
          };
        } else {
          return null;
        }
      })
      .filter(product => product !== null); // remove nulls (i.e., fully returned items)

    // Prepare final response
    const responseData = {
      _id: posBill._id,
      location: posBill.location,
      product_type: posBill.product_type,
      pay_mode: posBill.pay_mode,
      remarks: posBill.remarks,
      sale_mode: posBill.sale_mode,
      inv_no: posBill.inv_no,
      ledger: posBill.ledger,
      tax_type: posBill.tax_type,
      productDetails: updatedProductDetails,
      taxDetails: posBill.taxDetails,
      patient_name: posBill.patient_name,
      uhid: posBill.uhid,
      doctor_name: posBill.doctor_name,
      ipd_no: posBill.ipd_no,
      status: posBill.status,
      createdBy: posBill.createdBy,
      updatedBy: posBill.updatedBy,
      organisation: posBill.organisation,
      CreatedByDevice: posBill.CreatedByDevice,
      createdAt: posBill.createdAt
    };

    return res.status(200).json({
      message: "POS bill with return details fetched successfully",
      data: responseData,
      success: true
    });

  } catch (error) {
    console.error("Error in getPendingBillQty:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

