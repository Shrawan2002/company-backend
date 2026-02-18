const StockTransferVoucherModel = require("../models/StockTransferVoucherModel");
const WarehouseStockTransferModel = require("../models/WarehouseStockTransferModel")
const StockMaster = require("../models/StockMasterModel")
const os = require("os");
const mongoose = require("mongoose");

exports.createStockTransferVoucher = async (req, res) => {
  try {
    const { indent_no,from_location_id, productDetails, ...otherDetails } = req.body;
    let stock_transfer_no;
    const deviceName = os.hostname();
    const latestStockTransferNo = await StockTransferVoucherModel.findOne(
      {},
      "stock_transfer_no"
    ).sort({
      createdAt: -1,
    });
    if (latestStockTransferNo && latestStockTransferNo.stock_transfer_no) {
      const latestStockTransferNumber =
        parseInt(latestStockTransferNo.stock_transfer_no.split("-")[1], 10) || 0;
        stock_transfer_no = `STN-${latestStockTransferNumber + 1}`;
    } else {
      stock_transfer_no = `STN-1`; 
    }
    const warehouseDetails = await WarehouseStockTransferModel.findOne({ indent_no });
    if (!warehouseDetails) {
      return res.status(404).json({
        success: false,
        message: "Warehouse stock transfer data not found",
      });
    }
    const updatedAddDetails = warehouseDetails.add_details.map(detail => {
      const matchedProduct = productDetails.find(product => product._id.toString() === detail._id.toString());
      if (matchedProduct) {
        detail.status="voucher";
      }
      return detail;
    });
    warehouseDetails.add_details = updatedAddDetails;                            
    await warehouseDetails.save();
    const data = await StockTransferVoucherModel.create({
      ...otherDetails,
      productDetails,
      indent_no,
      stock_transfer_no,
      status: "active",
      createdAt: new Date(),
      CreatedByDevice: deviceName,
    });
    const stockMasterData = {
      doc_no: data.stock_transfer_no,
      productDetails: productDetails.map((item) => ({
        product:
          item.requested_product && item.
          issued_product
            ? item.
            issued_product
            : item.
            requested_product,
        inQty: 0,
        outQty:item.requested_qty && 
        item.issued_quantity
        ? item.
        issued_quantity
        : item.requested_qty,
        purRate: 0,
        saleRate: item.rate,
        purAmount: 0,
        saleAmount: item.amount,
        type:item.type,
        challan_no: data.stock_transfer_no,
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
        location : from_location_id,
        CreatedByDevice: deviceName,
        status: "active",
        createdAt: new Date(),
        organisation: item.organisation,
      })),
      createdAt: new Date(),
      CreatedByDevice: deviceName,
      status: "active",
    };
    await StockMaster.create(stockMasterData);
    res.status(200).json({
      success: true,
      data: data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Stock Transfer Voucher");
  }
};


exports.ApproveStockTransferVoucher = async (req, res) => {
  try {
    const { indent_no, productDetails } = req.body;

    // Find all stock transfer vouchers with the matching indent_no
    const stockvoucherDetailsList = await StockTransferVoucherModel.find({ indent_no });

    if (stockvoucherDetailsList.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No stock transfer vouchers found with the provided indent_no",
      });
    }

    // Loop through each stock transfer voucher and update product details
    const updatedStockVouchers = [];
    for (const stockvoucherDetails of stockvoucherDetailsList) {
      const updatedProductDetails = stockvoucherDetails.productDetails.map((detail) => {
        const matchedProduct = productDetails.find(
          (prod) => prod._id.toString() === detail._id.toString()
        );
        if (matchedProduct) {
          detail.approved = true;
        }

        return detail;
      });
      stockvoucherDetails.productDetails = updatedProductDetails;

      // Save the updated stock transfer voucher
      const updatedVoucher = await stockvoucherDetails.save();
      updatedStockVouchers.push(updatedVoucher);
    }

    return res.status(200).json({
      success: true,
      data: updatedStockVouchers,
    });

  } catch (err) {
    console.error(err);
    return res.status(400).json({ success: false, message: "Failed to update stock transfer voucher" });
  }
};



exports.getAllStockTransferVoucher = async (req, res) => {
  const {name} = req.query;
 console.log(name,"NAME IS HERE !!!")
  const condition = {};
  if (name) {
    const regex = { $regex: name, $options: "i" };
    condition["$or"] = [{ 
      stock_transfer_no: regex }, 
    ];
  }
  try {
    const stockTransferVoucher = await StockTransferVoucherModel.aggregate([
      {
        $lookup: {
          from: "warestocktransferrequests",
          localField: "indent_no",
          foreignField: "indent_no",
          as: "warehousestocktransferinfo",
        },
      },
      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "warehousestocktransferinfo.from_location",
          foreignField: "_id",
          as: "from_location",
        },
      },
      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "warehousestocktransferinfo.to_location",
          foreignField: "_id",
          as: "to_location",
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.issued_product",
          foreignField: "_id",
          as: "issued_product",  
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.requested_product",
          foreignField: "_id",
          as: "requested_product",
        },
      },
      {
        $addFields: {
          "productDetails.issued_product_name": { $arrayElemAt: ["$issued_product.main.name", 0] }, 
        },
      },
      {
        $addFields: {
          "productDetails.requested_product_name": { $arrayElemAt: ["$requested_product.main.name", 0] },
        },
      },
      { $unwind: "$from_location" },
      { $unwind: "$to_location" },
      { $unwind: "$warehousestocktransferinfo" },
      {
        $match: condition,
      },
    ]);
    const result = stockTransferVoucher.map((items) => {
      return {
        ...items,
        from_location_name: items.from_location.warehouse_name,
        to_location_name: items.to_location.warehouse_name,
        date: items.date,
      };
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Stock Transfer Voucher");
  }
};


exports.getAllStockTransferVoucherNotApproved = async (req, res) => {
  try {
    const stockTransferVoucher = await StockTransferVoucherModel.aggregate([
      {
        $match: {
          "productDetails.approved": false
        }
      },
      {
        $lookup: {
          from: "warestocktransferrequests",
          localField: "indent_no",
          foreignField: "indent_no",
          as: "warehousestocktransferinfo",
        },
      },
      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "warehousestocktransferinfo.from_location",
          foreignField: "_id",
          as: "from_location",
        },
      },
      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "warehousestocktransferinfo.to_location",
          foreignField: "_id",
          as: "to_location",
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.issued_product",
          foreignField: "_id",
          as: "issued_product",  
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.requested_product",
          foreignField: "_id",
          as: "requested_product",
        },
      },
      {
        $lookup: {
          from: "storeproductmasters",
          localField: "productDetails.issued_store_product",
          foreignField: "_id",
          as: "issued_store_product",  
        },
      },
      {
        $lookup: {
          from: "storeproductmasters",
          localField: "productDetails.requested_store_product",
          foreignField: "_id",
          as: "requested_store_product",
        },
      },
      
      // Fetching the "name" from "storeproductmasters" for issued and requested products
      {
        $addFields: {
          "productDetails.issued_store_product_name": {
            $arrayElemAt: ["$issued_store_product.name", 0]
          },
        },
      },
      {
        $addFields: {
          "productDetails.requested_store_product_name": {
            $arrayElemAt: ["$requested_store_product.name", 0]
          },
        },
      },
      
      // Fetching the "name" from "pharmacyproductmasters" for issued and requested products
      {
        $addFields: {
          "productDetails.issued_product_name": {
            $arrayElemAt: ["$issued_product.main.name", 0]
          },
        },
      },
      {
        $addFields: {
          "productDetails.requested_product_name": {
            $arrayElemAt: ["$requested_product.main.name", 0]
          },
        },
      },
      
      // Unwinding the array fields for easy access
      { $unwind: "$from_location" },
      { $unwind: "$to_location" },
      { $unwind: "$warehousestocktransferinfo" },
    ]);

    // Mapping results to add location names and other relevant data
    const result = stockTransferVoucher.map((items) => {
      return {
        ...items,
        from_location_name: items.from_location.warehouse_name,
        to_location_name: items.to_location.warehouse_name,
        date: items.date,
      };
    });

    // Sending the response
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Stock Transfer Voucher");
  }
};

exports.cancelIPDBill = async (req, res) => {
  try {
    const { id } = req.params;
    await IndoorServiceModel.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel IPD Bill");
  }
};

exports.deleteIPDBill = async (req, res) => {
  try {
    const { id } = req.params;
    await IndoorServiceModel.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete IPD Bill");
  }
};


exports.updateStockTransferVoucher = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const {
      productDetails = [],
      from_location_id,
      organisation,
      CreatedByDevice,
      createdBy,
      ...updateData
    } = req.body;

    if (!Array.isArray(productDetails)) {
      return res.status(400).json({ success: false, message: "Product Details must be an array" });
    }
    const pos = await StockTransferVoucherModel.findByIdAndUpdate(
      id,
      {
        ...updateData,
        productDetails,
        status: "active",
        CreatedByDevice: updatedByDevice,
        createdAt: new Date(),
        productDetails
      },
      { new: true }
    );
    if (!pos) {
      return res.status(404).json({
        success: false,
        message: "Failed to update Retail Sale POS",
      });
    }
  const StockTransferVoucher = await StockTransferVoucherModel.findById(id);
  if (!StockTransferVoucher) {
    return res.status(404).json({
      success: false,
      message: "RetailSale POS not found",
    });
  }
  const stock = await StockMaster.findOne({ doc_no:StockTransferVoucher.stock_transfer_no });
  if (!stock) {
    return res.status(404).json({
      success: false,
      message: "StockMaster not found",
    });
  }
  const newProductDetails = productDetails.map(detail => ({
    product:
    detail.requested_product && detail.
    issued_product
      ? detail.
      issued_product
      : detail.
      requested_product,
  inQty: 0,
  outQty:detail.requested_qty && 
  detail.issued_quantity
  ? detail.
  issued_quantity
  : detail.requested_qty,
  purRate: 0,
  saleRate: detail.rate,
  purAmount: 0,
  saleAmount: detail.amount,
  type:detail.type,
  challan_no: StockTransferVoucher.stock_transfer_no,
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
      data: StockTransferVoucher,
      message: "Retail Sale and StockMaster updated successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Retail Sale Pos");
  }
};
