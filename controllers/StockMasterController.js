const StockMaster = require("../models/StockMasterModel");
const PharmacyProductMaster = require("../models/PharmacyProductMasterModel");
const { parseExcelData } = require("../service/bulkImportPharmacyStockMaster");
const GoodReceiptNoteModel = require("../models/GoodReceiptNoteModel");
const ConsignmentReceiptModel = require("../models/ConsignmentReceiptModel");
const mongoose = require("mongoose");
const os = require("os");

exports.addStockMaster = async (req, res) => {
  try {
    const deviceName = os.hostname();
    const { invoice_no, productDetails, createdBy,doc_no } = req.body;
    if (!Array.isArray(productDetails) || productDetails.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Product details must be provided." });
    }
    for (let product of productDetails) {
      const { cnt } = product;
      if (cnt) {
        const goodReceiptNote = await GoodReceiptNoteModel.findOne({
          cnt,
        });
        if (goodReceiptNote) {
          goodReceiptNote.in_stock_master = true;
          await goodReceiptNote.save();
        } else {
          console.warn(`No Good Receipt Note found for cnt: ${cnt}`);
        }
      }
    }
    for (let product of productDetails) {
      const { cnt } = product;
      if (cnt) {
        const ConsignmentReceipt = await ConsignmentReceiptModel.findOne({
          cnt,
        });
        if (ConsignmentReceipt) {
          ConsignmentReceipt.in_stock_master = true;
          await ConsignmentReceipt.save();
        } else {
          console.warn(`No Consignment Note found for cnt: ${cnt}`);
        }
      }
    }
    const stock = await StockMaster.create({
      doc_no,
      invoice_no,
      productDetails,
      status: "active",
      CreatedByDevice: deviceName,
      createdBy,
      createdAt: new Date(),
    });

    res.status(200).json({
      success: true,
      data: stock,
    });
  } catch (err) {
    console.error("Error:", err.message);
    res.status(400).send("Failed to create Stock Master");
  }
};

exports.createOrUpdateStockMaster = async (req, res) => {
    try {
        const { doc_no, productDetails, createdBy, CreatedByDevice } = req.body;

        if (!productDetails || !Array.isArray(productDetails)) {
            return res.status(400).json({ message: "Invalid or missing productDetails array" });
        }

        let entriesToInsert = [];
        for (const incomingDetail of productDetails) {
            const { consignment_no, product, inQty } = incomingDetail;

            if (!consignment_no || !product) {
                continue; 
            }
            const existingStock = await StockMaster.findOne({
                "productDetails.challan_no": consignment_no,
                "productDetails.product": product
            });
            let matchedQty = 0;
            if (existingStock) {
                const matchedDetail = existingStock.productDetails.find(
                    (detail) =>
                        detail.challan_no === consignment_no &&
                        detail.product.toString() === product.toString()
                );
                if (matchedDetail) {
                    matchedQty = matchedDetail.inQty || 0;
                }
            }
            const remainingQty = inQty - matchedQty;
            if (remainingQty > 0) {
                const updatedDetail = {
                    ...incomingDetail,
                    inQty: remainingQty,
                    purAmount: remainingQty * (incomingDetail.purRate || 0),
                    saleAmount: remainingQty * (incomingDetail.saleRate || 0),
                };
                entriesToInsert.push(updatedDetail);
            }
        }
        if (entriesToInsert.length === 0) {
            return res.status(200).json({ message: "No new quantities to insert. All items already exist." });
        }
        const newStockEntry = new StockMaster({
            doc_no,
            productDetails: entriesToInsert,
            createdBy: createdBy || "System",
            CreatedByDevice: CreatedByDevice || "Unknown"
        });
        await newStockEntry.save();
                    for (let product of productDetails) {
      const { cnt } = product;
      if (cnt) {
        const goodReceiptNote = await GoodReceiptNoteModel.findOne({
          cnt,
        });
        if (goodReceiptNote) {
          goodReceiptNote.in_stock_master = true;
          await goodReceiptNote.save();
        } else {
          console.warn(`No Good Receipt Note found for cnt: ${cnt}`);
        }
      }
    }
        return res.status(201).json({
            success :true,
            message: "StockMaster entry created with updated quantities.",
            data: newStockEntry
        });

    } catch (error) {
        console.error("Error creating/updating StockMaster:", error);
        return res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};



exports.getAllStockMaster = async (req, res) => {
  try {
    const data = await StockMaster.find({}, "-__v")
      .populate("productDetails.product")
      .populate("productDetails.supplier");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getStockMasterDropdown = async (req, res) => {
  try {
    const { limit, name } = req.query;
    const filter = { status: { $ne: "inactive" } };
    let productFilter = {};
    if (name) {
      productFilter["main.name"] = { $regex: name, $options: "i" };
    }
    const matchingProducts = await PharmacyProductMaster.find(
      productFilter,
      "_id"
    );
    if (matchingProducts.length > 0) {
      filter["productDetails.product"] = {
        $in: matchingProducts.map((product) => product._id),
      };
    } else {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }
    const parsedLimit = limit ? parseInt(limit) : null;
    let query = StockMaster.find(filter, "-__v")
      .populate("productDetails.product")
      .populate("productDetails.supplier");
    if (parsedLimit) {
      query = query.limit(parsedLimit);
    }
    const data = await query;
    const uniqueStockMasters = [];
    const seenProducts = new Set();
    data.forEach((stockMaster) => {
      const uniqueProducts = [];
      stockMaster.productDetails.forEach((productDetail) => {
        const productId = productDetail.product._id.toString();
        if (!seenProducts.has(productId)) {
          uniqueProducts.push(productDetail);
          seenProducts.add(productId);
        }
      });
      if (uniqueProducts.length > 0) {
        uniqueStockMasters.push({
          ...stockMaster.toObject(),
          productDetails: uniqueProducts,
        });
      }
    });
    res.status(200).json({
      success: true,
      data: uniqueStockMasters,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getStockAddDetails = async (req, res) => {
  try {
    // Fetch consignment data excluding inactive entries
    const consignmentData = await StockMaster.find(
      { status: { $ne: "inactive" } },
      "supplier cnt createdAt _id location productDetails"
    )
      .lean()
      .populate({
        path: "productDetails.product",
        select: "main.name", // Include only the 'name' field from productMaster
      });

    // If you have a list of stockBatchNos, load them here
    const stockBatchNos = []; // Adjust based on your use case

    // Flattening the productDetails for each consignment
    const simplifiedData = consignmentData.reduce(
      (acc, { cnt, supplier, location, createdAt, _id, productDetails }) => {
        // Assuming productDetails is an array with product data in each entry
        const flattenedDetails = productDetails.map((detail) => ({
          supplier: detail.supplier,
          location: detail.location,
          _id,
          cnt,
          createdAt,
          batch_no: detail.batch_no,
          bill_qty: detail.bill_qty,
          cnt: detail.cnt,
          conversion: detail.conversion,
          dis_amt: detail.dis_amt,
          dis_percent: detail.dis_percent,
          exp_date: detail.exp_date,
          free_qty: detail.free_qty,
          gst: detail.gst,
          hsn_code: detail.hsn_code,
          mfg_date: detail.mfg_date,
          mrp: detail.mrp,
          packing: detail.packing,
          product: detail.product,
          rate: detail.rate,
          total_qty: detail.total_qty,
          _id: detail._id, // If the detail object has its own _id
        }));

        return acc.concat(flattenedDetails);
      },
      []
    );

    // Return the simplified and flattened data
    res.status(200).json({
      success: true,
      data: simplifiedData,
    });
  } catch (err) {
    console.error("Error fetching consignment data:", err);
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getStockMasterDetails = async (req, res) => {
  const {  name, page = 1, limit = 10} = req.query;
    const pageNumber = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNumber - 1) * pageSize;
  try {
    const data = await StockMaster.aggregate([
      {
        $match: {
          status: { $ne: "inactive" },
        },
      },
      {
        $unwind: "$productDetails",
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productDetails.product",
        },
      },
      {
        $unwind: "$productDetails.product",
      },

      // 🧠 Lookup for generic_1
      {
        $lookup: {
          from: "pharmacygenerics",
          localField: "productDetails.product.product_config.generic_1",
          foreignField: "_id",
          as: "productDetails.product.product_config.generic_1",
        },
      },
      {
        $unwind: {
          path: "$productDetails.product.product_config.generic_1",
          preserveNullAndEmptyArrays: true,
        },
      },

      // 🧠 Lookup for generic_2
      {
        $lookup: {
          from: "pharmacygenerics",
          localField: "productDetails.product.product_config.generic_2",
          foreignField: "_id",
          as: "productDetails.product.product_config.generic_2",
        },
      },
      {
        $unwind: {
          path: "$productDetails.product.product_config.generic_2",
          preserveNullAndEmptyArrays: true,
        },
      },

      // 🔍 Match by product name or generic_1.generic_name
      ...(name
        ? [
            {
              $match: {
                $or: [
                  { "productDetails.product.main.name": { $regex: name, $options: "i" } },
                  { "productDetails.product.product_config.generic_1.generic_name": { $regex: name, $options: "i" } },
                ],
              },
            },
          ]
        : []),

      {
        $lookup: {
          from: "accountledgers",
          localField: "productDetails.supplier",
          foreignField: "_id",
          as: "productDetails.supplier",
        },
      },
      {
        $unwind: "$productDetails.supplier",
      },
      {
        $group: {
          _id: "$productDetails.product._id",
          doc: { $first: "$$ROOT" },
        },
      },
      {
        $replaceRoot: { newRoot: "$doc" },
      },
      {
        $group: {
          _id: "$_id",
          status: { $first: "$status" },
          productDetails: { $push: "$productDetails" },
        },
      },
      { $skip: skip },
      { $limit: pageSize },
    ]).allowDiskUse(true); 
    
    res.status(200).json({
    success: true,
      page: pageNumber,
      limit: pageSize,
      count: data.length,
      data: data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};



exports.getSuppilerWiseStock = async (req, res) => {
  const { supplier } = req.query;
  try {
    const supplierId = new mongoose.Types.ObjectId(supplier);
    const data = await StockMaster.aggregate([
      {
        $match: {
          status: { $ne: "inactive" },
          doc_no: { $regex: /^CNT/i },
        },
      },
      {
        $unwind: "$productDetails",
      },
      {
        $match: {
          "productDetails.supplier": supplierId,
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "product",
        },
      },
      {
        $unwind: {
          path: "$product",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "accountledgers",
          localField: "productDetails.supplier",
          foreignField: "_id",
          as: "supplier",
        },
      },
      {
        $unwind: {
          path: "$supplier",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          "productDetails.product": "$product",
          "productDetails.supplier": "$supplier",
        },
      },
      {
        $group: {
          _id: "$_id",
          status: { $first: "$status" },
          doc_no: { $first: "$doc_no" },
          productDetails: { $push: "$productDetails" },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(400).send(err.message);
  }
};


exports.getSuppilerWiseStockGrn = async (req, res) => {
  const { supplier } = req.query;
  try {
    const supplierId = new mongoose.Types.ObjectId(supplier);
    const data = await StockMaster.aggregate([
      {
        $match: {
          status: { $ne: "inactive" },
          doc_no: { $regex: /^GRN/i },
        },
      },
      {
        $unwind: "$productDetails",
      },
      {
        $match: {
          "productDetails.supplier": supplierId,
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "product",
        },
      },
      {
        $unwind: {
          path: "$product",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "accountledgers",
          localField: "productDetails.supplier",
          foreignField: "_id",
          as: "supplier",
        },
      },
      {
        $unwind: {
          path: "$supplier",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          "productDetails.product": "$product",
          "productDetails.supplier": "$supplier",
        },
      },
      {
        $group: {
          _id: "$_id",
          status: { $first: "$status" },
          doc_no: { $first: "$doc_no" },
          productDetails: { $push: "$productDetails" },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(400).send(err.message);
  }
};



exports.getAllConsignmentSupplierWiseStocks = async (req, res) => {
  const { supplier } = req.query;
  try {
    const data = await StockMaster.aggregate([
      {
        $match: {
          status: { $ne: "inactive" },
        },
      },
      {
        $unwind: "$productDetails",
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productDetails.product",
        },
      },
      {
        $unwind: "$productDetails.product",
      },
      {
        $lookup: {
          from: "accountledgers",
          localField: "productDetails.supplier",
          foreignField: "_id",
          as: "productDetails.supplier",
        },
      },
      {
        $unwind: "$productDetails.supplier",
      },
      {
        $match: {
          "productDetails.supplier._id": new mongoose.Types.ObjectId(supplier),
          "productDetails.cnt": { $regex: /^CNT/i },
        },
      },
      {
        $group: {
          _id: {
            product: "$productDetails.product._id",
            cnt: "$productDetails.cnt",
            batch_no: "$productDetails.batch_no",
          },
          productDetail: { $first: "$productDetails" },
        },
      },
      {
        $replaceRoot: { newRoot: "$productDetail" },
      },
    ]);

    res.status(200).json({
      success: true,
      data: data,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};



exports.getAllGrnSupplierWiseStocks = async (req, res) => {
  const { supplier } = req.query;
  try {
    const data = await StockMaster.aggregate([
      {
        $match: {
          status: { $ne: "inactive" },
        },
      },
      {
        $unwind: "$productDetails",
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productDetails.product",
        },
      },
      {
        $unwind: "$productDetails.product",
      },
      {
        $lookup: {
          from: "accountledgers",
          localField: "productDetails.supplier",
          foreignField: "_id",
          as: "productDetails.supplier",
        },
      },
      {
        $unwind: "$productDetails.supplier",
      },
      {
        $match: {
          "productDetails.supplier._id": new mongoose.Types.ObjectId(supplier),
          "productDetails.cnt": { $regex: /^GRN/i },
        },
      },
      {
        $group: {
          _id: {
            product: "$productDetails.product._id",
            cnt: "$productDetails.cnt",
            batch_no: "$productDetails.batch_no",
          },
          productDetail: { $first: "$productDetails" },
        },
      },
      {
        $replaceRoot: { newRoot: "$productDetail" },
      },
    ]);

    res.status(200).json({
      success: true,
      data: data,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};


exports.getTotalStocks = async (req, res) => {
  const { limit, name } = req.query;
  const filter = [];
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
    filter.push({
      $match: {
        "productDetails.product": sanitizedName,
      },
    });
  }

  const parsedLimit = limit ? parseInt(limit) : null;

  try {
    const query = StockMaster.aggregate([
      { $unwind: "$productDetails" },
      ...filter,
      {
        $group: {
          _id: {
            product: "$productDetails.product",
            batch_no: "$productDetails.batch_no",
            exp_date: "$productDetails.exp_date",
          },
          totalQuantity: {
            $sum: {
              $subtract: ["$productDetails.inQty", "$productDetails.outQty"],
            },
          },
          productDetails: { $first: "$productDetails" },
        },
      },
      {
        $match: {
          totalQuantity: { $gt: 0 },
        },
      },
      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "productDetails.location",
          foreignField: "_id",
          as: "locationDetails",
        },
      },
      {
        $unwind: {
          path: "$locationDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productDetails.productInfo",
        },
      },
      {
        $unwind: {
          path: "$productDetails.productInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "accountledgers",
          localField: "productDetails.supplier",
          foreignField: "_id",
          as: "productDetails.supplier",
        },
      },
      {
        $unwind: {
          path: "$productDetails.supplier",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "purchaseuoms",
          localField: "productDetails.productInfo.main.purchasing_unit",
          foreignField: "_id",
          as: "productDetails.productInfo.main.purchasing_unit_info",
        },
      },
      {
        $unwind: {
          path: "$productDetails.productInfo.main.purchasing_unit_info",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          product: "$_id.product",
          batch_no: "$_id.batch_no",
          exp_date: "$_id.exp_date",
          location: {
            _id: "$locationDetails._id",
            location: "$locationDetails.warehouse_name",
          },
          productDetails: {
            product: 1,
            packing: 1,
            gst: 1,
            batch_no: 1,
            exp_date: 1,
            unit: 1,
            challan_no: 1,
            total_qty: 1,
            bill_qty: 1,
            free_qty: 1,
            rate: 1,
            conversion: 1,
            dis_per: 1,
            dis_amt: 1,
            mrp: 1,
            purRate:1,
            productInfo: 1,
            supplier: 1,
            totalQuantity: "$totalQuantity", 
          },
        },
      },
      ...(parsedLimit ? [{ $limit: parsedLimit }] : []),
    ]);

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


exports.getMultiProductTotalStocks = async (req, res) => {
  const { limit, name } = req.query;
  const filter = [];
  let sanitizedNames = [];

  if (name) {
    // Accept comma-separated list or an array
    const nameArray = Array.isArray(name) ? name : name.split(',');

    sanitizedNames = nameArray
      .map((id) => (mongoose.Types.ObjectId.isValid(id) ? new mongoose.Types.ObjectId(id) : null))
      .filter((id) => id !== null);

    if (sanitizedNames.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ObjectId format for product(s).",
      });
    }

    filter.push({
      $match: {
        "productDetails.product": { $in: sanitizedNames },
      },
    });
  }

  const parsedLimit = limit ? parseInt(limit) : null;

  try {
    const query = StockMaster.aggregate([
      { $unwind: "$productDetails" },
      ...filter,
      {
        $group: {
          _id: {
            product: "$productDetails.product",
            batch_no: "$productDetails.batch_no",
            exp_date: "$productDetails.exp_date",
          },
          totalQuantity: {
            $sum: {
              $subtract: ["$productDetails.inQty", "$productDetails.outQty"],
            },
          },
          productDetails: { $first: "$productDetails" },
        },
      },
      {
        $match: {
          totalQuantity: { $gt: 0 },
        },
      },
      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "productDetails.location",
          foreignField: "_id",
          as: "locationDetails",
        },
      },
      {
        $unwind: {
          path: "$locationDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productDetails.productInfo",
        },
      },
      {
        $unwind: {
          path: "$productDetails.productInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "accountledgers",
          localField: "productDetails.supplier",
          foreignField: "_id",
          as: "productDetails.supplier",
        },
      },
      {
        $unwind: {
          path: "$productDetails.supplier",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "purchaseuoms",
          localField: "productDetails.productInfo.main.purchasing_unit",
          foreignField: "_id",
          as: "productDetails.productInfo.main.purchasing_unit_info",
        },
      },
      {
        $unwind: {
          path: "$productDetails.productInfo.main.purchasing_unit_info",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          product: "$_id.product",
          batch_no: "$_id.batch_no",
          exp_date: "$_id.exp_date",
          location: {
            _id: "$locationDetails._id",
            location: "$locationDetails.warehouse_name",
          },
          productDetails: {
            product: 1,
            packing: 1,
            gst: 1,
            batch_no: 1,
            exp_date: 1,
            unit: 1,
            challan_no: 1,
            total_qty: 1,
            bill_qty: 1,
            free_qty: 1,
            rate: 1,
            conversion: 1,
            dis_per: 1,
            dis_amt: 1,
            mrp: 1,
            purRate: 1,
            productInfo: 1,
            supplier: 1,
            totalQuantity: "$totalQuantity",
          },
        },
      },
      ...(parsedLimit ? [{ $limit: parsedLimit }] : []),
    ]);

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


exports.getTotalProductStock = async (req, res) => {
  const { name } = req.query;

  // Validate ObjectId
  if (!name || !mongoose.Types.ObjectId.isValid(name)) {
    return res.status(400).json({
      success: false,
      message: "Invalid or missing ObjectId format for product.",
    });
  }

  const productId = new mongoose.Types.ObjectId(name);

  try {
    const result = await StockMaster.aggregate([
      // Unwind the productDetails array to access each item
      { $unwind: "$productDetails" },

      // Match only documents where productDetails.product matches the given ID
      {
        $match: {
          "productDetails.product": productId,
        },
      },

      // Group by product and calculate inQty - outQty for totalStock
      {
        $group: {
          _id: "$productDetails.product",
          totalStock: {
            $sum: {
              $subtract: ["$productDetails.inQty", "$productDetails.outQty"],
            },
          },
        },
      },

      // Lookup product information
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "_id",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      {
        $unwind: {
          path: "$productInfo",
          preserveNullAndEmptyArrays: true,
        },
      },

      // Final output formatting
      {
        $project: {
          _id: 0,
          productId: "$_id",
          totalStock: 1,
          productInfo: {
            _id: "$productInfo._id",
            name: "$productInfo.name",
            code: "$productInfo.code",
            main: "$productInfo.main",
          },
        },
      },
    ]);

    // If no result, return null in data
    const data = result.length > 0 ? result[0] : null;

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error("Error in getTotalProductStock:", err);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message,
    });
  }
};


exports.getNearestExpiryProduct = async (req, res) => {
  const { limit, name } = req.query;
  const filter = [];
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

    filter.push({
      $match: {
        "productDetails.product": sanitizedName,
      },
    });
  }

  try {
    const query = StockMaster.aggregate([
      { $unwind: "$productDetails" },
      ...filter,
      {
        $group: {
          _id: {
            product: "$productDetails.product",
            batch_no: "$productDetails.batch_no",
            exp_date: "$productDetails.exp_date",
          },
          totalQuantity: {
            $sum: {
              $subtract: ["$productDetails.inQty", "$productDetails.outQty"],
            },
          },
          productDetails: { $first: "$productDetails" },
        },
      },
      {
        $match: {
          totalQuantity: { $gt: 0 },
        },
      },
      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "productDetails.location",
          foreignField: "_id",
          as: "locationDetails",
        },
      },
      {
        $unwind: {
          path: "$locationDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productDetails.productInfo",
        },
      },
      {
        $unwind: {
          path: "$productDetails.productInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "accountledgers",
          localField: "productDetails.supplier",
          foreignField: "_id",
          as: "productDetails.supplier",
        },
      },
      {
        $unwind: {
          path: "$productDetails.supplier",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "purchaseuoms",
          localField: "productDetails.productInfo.main.purchasing_unit",
          foreignField: "_id",
          as: "productDetails.productInfo.main.purchasing_unit_info",
        },
      },
      {
        $unwind: {
          path: "$productDetails.productInfo.main.purchasing_unit_info",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          product: "$_id.product",
          batch_no: "$_id.batch_no",
          exp_date: "$_id.exp_date",
          location: {
            _id: "$locationDetails._id",
            location: "$locationDetails.warehouse_name",
          },
          productDetails: {
            product: 1,
            packing: 1,
            gst: 1,
            batch_no: 1,
            exp_date: 1,
            unit: 1,
            challan_no: 1,
            total_qty: 1,
            bill_qty: 1,
            free_qty: 1,
            rate: 1,
            conversion: 1,
            dis_per: 1,
            dis_amt: 1,
            mrp: 1,
            productInfo: 1,
            supplier: 1,
            totalQuantity: "$totalQuantity", 
          },
        },
      },
      ...(name
        ? [ // Only if a specific product is queried, sort by exp_date and return the nearest one
            { $sort: { exp_date: 1 } },
            { $limit: 1 }
          ]
        : (limit ? [{ $limit: parseInt(limit) }] : []))
    ]);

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



const path = require("path");
const fs = require("fs");
const XLSX = require("xlsx");

exports.bulkImport = async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).send("No file uploaded.");
    }

    function cleanName(name) {
      return name
        .trim()
        .replace(/([^\w\s\(\)\[\]\{\}])/g, " $1 ") // Add spaces around special characters
        .replace(/(\s*[^\w\s\(\)\[\]\{\}]\s*)+/g, " $1 ") // Normalize multiple special characters
        .replace(/\s+/g, " ") // Normalize all spaces
        .replace(/\(\s*/g, "( ") // Add proper space after '('
        .replace(/\s*\)/g, " )") // Add proper space before ')'
        .replace(/\[\s*/g, "[ ") // Add proper space after '['
        .replace(/\s*\]/g, " ]") // Add proper space before ']'
        .replace(/\{\s*/g, "{ ") // Add proper space after '{'
        .replace(/\s*\}/g, " }") // Add proper space before '}'
        .replace(/([^\w\s])\1+/g, "$1") // Remove repeated special characters
        .replace(/^\s*[^\w\s]+|[^\w\s]+\s*$/g, "") // Remove leading/trailing special characters
        .replace(/\s+([^\w\s])/g, "$1") // Remove unnecessary spaces before special characters
        .replace(/([^\w\s])\s(?=[^\w\s])/g, "$1") // Remove spaces between consecutive special characters
        .replace(/[.*+?^=!:${}()|\[\]\/\\]/g, "\\$&") // Escape special characters for regex
        .trim(); // Final step: trim for safety
    }

    // Parse Excel Data
    const parsedData = await parseExcelData(file);

    // Clean all product names
    const cleanedProductNames = parsedData.map((item) =>
      cleanName(item.product)
    );

    // Fetch all products by cleaned names from PharmacyProductMaster
    const products = await PharmacyProductMaster.find({
      "main.name": {
        $in: cleanedProductNames.map((name) => new RegExp(name, "i")),
      },
    });

    // Find any products that are not in the PharmacyProductMaster collection
    const missingProducts = cleanedProductNames.filter(
      (cleanedName) =>
        !products.some(
          (product) =>
            product.main.name &&
            cleanName(product.main.name).toLowerCase() ===
            cleanedName.toLowerCase()
        )
    );

    // Create stock entries in bulk
    const stockData = parsedData
      .map((item) => {
        const matchedProduct = products.find(
          (product) =>
            product.main.name &&
            cleanName(product.main.name).toLowerCase() ===
            cleanName(item.product).toLowerCase()
        );

        if (!matchedProduct) {
          return null;
        }

        return {
          productDetails: [
            {
              product: matchedProduct._id,
              cnt: item.cnt,
              hsn_code: matchedProduct.hsn_code,
              mrp: item.mrp,
              supplier: item.supplier,
              unit: item.unit,
              bill_qty: item.bill_qty,
              packing: item.packing,
              free_qty: item.free_qty,
              rate: item.rate,
              gst: matchedProduct.tax_percentage,
              dis_amt: item.dis_amt,
              dis_percent: item.dis_percent,
              batch_no: item.batch_no,
              total_qty: item.total_qty,
              mfg_date: new Date(item.mfg_date),
              exp_date: new Date(item.exp_date),
              location: item.location,
            },
          ],
          createdBy: "Admin Bulk",
          organisation: "Organisation Admin",
          CreatedByDevice: "Admin bulk",
        };
      })
      .filter(Boolean); // Remove null values for unmatched products

    // Insert stock data into the StockMaster collection
    await StockMaster.insertMany(stockData);

    // Handle missing products
    if (missingProducts.length > 0) {
      // Generate Excel file for missing products
      const missingExcel = await generateMissingProductExcel(missingProducts);
      return res.status(200).send({
        message: "Some products are missing in the database.",
        missingProductsExcel: missingExcel,
      });
    }

    res.status(200).send("File uploaded and data imported successfully!");
  } catch (error) {
    console.error(error);
    res.status(400).send(`Error: ${error.message}`);
  }
};

// Function to generate an Excel file for missing products
async function generateMissingProductExcel(missingProducts) {
  const missingProductsFilePath = path.join(
    __dirname,
    "../uploads/",
    "missingProducts.xlsx"
  );

  // Delete the old file if it exists
  if (fs.existsSync(missingProductsFilePath)) {
    fs.unlinkSync(missingProductsFilePath);
  }

  // Create a worksheet with the missing product names
  const ws = XLSX.utils.aoa_to_sheet([
    ["Missing Products"],
    ...missingProducts.map((name) => [name]),
  ]);

  // Create a new workbook and append the worksheet
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Missing Products");

  // Write the Excel file to the file system
  XLSX.writeFile(wb, missingProductsFilePath);

  return "missingProducts.xlsx"; // Return the file path for download
}


exports.updateBulkStock = async (req, res) => {
  try {
    const { stockUpdates } = req.body;

    if (!Array.isArray(stockUpdates) || stockUpdates.length === 0) {
      return res.status(400).json({ message: "Invalid data. Please provide an array of updates." });
    }


    const bulkOps = stockUpdates.map(update => {
      return {
        updateOne: {
          filter: { 'productDetails._id': update.productDetails._id },
          update: {
            $set: {
              'productDetails.$.batch_no': update.productDetails.batch_no,
              'productDetails.$.bill_qty': update.productDetails.bill_qty,
              'productDetails.$.cnt': update.productDetails.cnt,
              'productDetails.$.conversion': update.productDetails.conversion,
              'productDetails.$.dis_amt': update.productDetails.dis_amt,
              'productDetails.$.dis_percent': update.productDetails.dis_percent,
              'productDetails.$.exp_date': update.productDetails.exp_date,
              'productDetails.$.free_qty': update.productDetails.free_qty,
              'productDetails.$.gst': update.productDetails.gst,
              'productDetails.$.hsn_code': update.productDetails.hsn_code,
              'productDetails.$.location': update.productDetails.location,
              'productDetails.$.mrp': update.productDetails.mrp,
              'productDetails.$.packing': update.productDetails.packing,
              'productDetails.$.rate': update.productDetails.rate,
              'productDetails.$.supplier': update.productDetails.supplier,
              'productDetails.$.total_qty': update.productDetails.total_qty,
              'productDetails.$.mfg_date': update.productDetails.mfg_date,
              'productDetails.$.exp_date': update.productDetails.exp_date
            },
          },
        },
      };
    });


    const result = await StockMaster.bulkWrite(bulkOps);


    return res.status(200).json({
      success: true,
      message: "Stock updated successfully",
      result: result,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to update stock",
      error: error.message,
    });
  }
};


exports.getAllconsignments = async (req, res) => {
  const { supplier, batch_no } = req.query;
  if (!supplier || !batch_no) {
    return res.status(400).json({
      success: false,
      message: "Both 'supplier' and 'batch_no' are required.",
    });
  }
  try {
    const query = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      {
        $match: {
          "productDetails.supplier": new mongoose.Types.ObjectId(supplier),
          "productDetails.batch_no": batch_no,
          "productDetails.challan_no": { $regex: "^CNT", $options: "i" } 
        },
      },
      {
        $project: {
          _id: 0,
          cnt: "$productDetails.challan_no",
          bill_qty: "$productDetails.bill_qty",
        },
      },
    ]);
    res.status(200).json({
      success: true,
      data: query,
    });
  } catch (err) {
    console.error("Error fetching consignments:", err);
    res.status(500).json({
      success: false,
      message: "An error occurred while processing the request.",
    });
  }
};


exports.getAllGrns = async (req, res) => {
  const { supplier, batch_no } = req.query;
  if (!supplier || !batch_no) {
    return res.status(400).json({
      success: false,
      message: "Both 'supplier' and 'batch_no' are required.",
    });
  }
  try {
    const query = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      {
        $match: {
          "productDetails.supplier": new mongoose.Types.ObjectId(supplier),
          "productDetails.batch_no": batch_no,
          "productDetails.challan_no": { $regex: "^GRN", $options: "i" }
        },
      },
      {
        $project: {
          _id: 0,
          cnt: "$productDetails.challan_no",
          bill_qty: "$productDetails.bill_qty",
        },
      },
    ]);
    res.status(200).json({
      success: true,
      data: query,
    });
  } catch (err) {
    console.error("Error fetching consignments:", err);
    res.status(500).json({
      success: false,
      message: "An error occurred while processing the request.",
    });
  }
};


exports.getProductConsumption = async (req, res) => {
  const { name } = req.query;
  if (!name || !mongoose.Types.ObjectId.isValid(name)) {
    return res.status(400).json({
      success: false,
      message: "Invalid or missing ObjectId format for product.",
    });
  }
  const productId = new mongoose.Types.ObjectId(name);
  const now = new Date();
  const past30Days = new Date(now);
  past30Days.setDate(past30Days.getDate() - 30);
  const past15Days = new Date(now);
  past15Days.setDate(past15Days.getDate() - 15);
  try {
    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      {
        $match: {
          "productDetails.product": productId,
        },
      },
      {
        $addFields: {
          createdAt: "$createdAt",
          isLast30Days: {
            $cond: [{ $gte: ["$createdAt", past30Days] }, true, false],
          },
          isLast15Days: {
            $cond: [{ $gte: ["$createdAt", past15Days] }, true, false],
          },
        },
      },
      {
        $group: {
          _id: "$productDetails.product",
          totalStock: {
            $sum: {
              $subtract: ["$productDetails.inQty", "$productDetails.outQty"],
            },
          },
          totalOutQty30Days: {
            $sum: {
              $cond: [
                { $gte: ["$createdAt", past30Days] },
                "$productDetails.outQty",
                0,
              ],
            },
          },
          totalOutQty15Days: {
            $sum: {
              $cond: [
                { $gte: ["$createdAt", past15Days] },
                "$productDetails.outQty",
                0,
              ],
            },
          },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "_id",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      {
        $unwind: {
          path: "$productInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          productId: "$_id",
          totalStock: 1,
          totalOutQty30Days: 1,
          totalOutQty15Days: 1,
          productInfo: {
            _id: "$productInfo._id",
            name: "$productInfo.name",
            code: "$productInfo.code",
            main: "$productInfo.main",
          },
        },
      },
    ]);
    const data = result.length > 0 ? result[0] : null;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error("Error in getTotalProductStock:", err);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message,
    });
  }
};



exports.getMulipleTotalProductStock = async (req, res) => {
  const { name,location } = req.query;
  if (!name) {
    return res.status(400).json({
      success: false,
      message: "Missing product IDs.",
    });
  }
  const productIds = name.split(',').map(id => id.trim());
  const validProductIds = productIds
    .filter(id => mongoose.Types.ObjectId.isValid(id))
    .map(id => new mongoose.Types.ObjectId(id));

  if (validProductIds.length === 0) {
    return res.status(400).json({
      success: false,
      message: "No valid ObjectIds provided.",
    });
  }
 const matchStage = {}
 if (location && mongoose.Types.ObjectId.isValid(location)) {
      matchStage["productDetails.location"] = new mongoose.Types.ObjectId(location);
    }

  try {
    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      { $match: matchStage },
      {
        $match: {
          "productDetails.product": { $in: validProductIds },
        },
      },
      {
        $group: {
          _id: {
            product: "$productDetails.product",
            batch_no: "$productDetails.batch_no",
            exp_date: "$productDetails.exp_date",
          },
          totalInQty: {
            $sum: {
              $cond: [
                { $gt: ["$productDetails.inQty", 0] },
                "$productDetails.inQty",
                0
              ]
            }
          },
          totalOutQty: {
            $sum: {
              $cond: [
                { $gt: ["$productDetails.outQty", 0] },
                "$productDetails.outQty",
                0
              ]
            }
          },
          rate: { $first: "$productDetails.rate" },
          mrp: { $first: "$productDetails.mrp" },
        }
      },
      {
        $addFields: {
          totalStock: { $subtract: ["$totalInQty", "$totalOutQty"] },
          stockValue: {
            $multiply: [
              { $subtract: ["$totalInQty", "$totalOutQty"] },
              "$rate"
            ]
          }
        }
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "_id.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      {
        $unwind: {
          path: "$productInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          productId: "$_id.product",
          batch_no: "$_id.batch_no",
          exp_date: "$_id.exp_date",
          rate: 1,
          mrp: 1,
          totalInQty: 1,
          totalOutQty: 1,
          totalStock: 1,
          stockValue: 1,
          productInfo: {
            _id: "$productInfo._id",
            name: "$productInfo.name",
            code: "$productInfo.code",
            main: "$productInfo.main",
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.error("Error in getMulipleTotalProductStock:", err);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message,
    });
  }
};



exports.getMulipleTotalProductStockByGroup = async (req, res) => {
  const { group ,location} = req.query;

  const groupIds = group
    ? group
        .split(",")
        .map((id) => id.trim())
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(id))
    : [];

  if (groupIds.length === 0) {
    return res.status(400).json({
      success: false,
      message: "No valid group ObjectIds provided.",
    });
  }

   const matchStage = {}
 if (location && mongoose.Types.ObjectId.isValid(location)) {
      matchStage["productDetails.location"] = new mongoose.Types.ObjectId(location);
    }
  try {
    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
       { $match: matchStage },
      {
        $addFields: {
          "productDetails.inQty": {
            $cond: {
              if: { $eq: [{ $type: "$productDetails.inQty" }, "string"] },
              then: { $toDouble: "$productDetails.inQty" },
              else: "$productDetails.inQty",
            },
          },
          "productDetails.outQty": {
            $cond: {
              if: { $eq: [{ $type: "$productDetails.outQty" }, "string"] },
              then: { $toDouble: "$productDetails.outQty" },
              else: "$productDetails.outQty",
            },
          },
        },
      },
      {
        $group: {
          _id: {
            product: "$productDetails.product",
            batch_no: "$productDetails.batch_no",
            exp_date: "$productDetails.exp_date",
          },
          totalInQty: {
            $sum: {
              $cond: [{ $gt: ["$productDetails.inQty", 0] }, "$productDetails.inQty", 0],
            },
          },
          totalOutQty: {
            $sum: {
              $cond: [{ $gt: ["$productDetails.outQty", 0] }, "$productDetails.outQty", 0],
            },
          },
          rate: { $first: "$productDetails.rate" },
          mrp: { $first: "$productDetails.mrp" },
        },
      },
      {
        $addFields: {
          totalStock: { $subtract: ["$totalInQty", "$totalOutQty"] },
          stockValue: {
            $multiply: [
              { $subtract: ["$totalInQty", "$totalOutQty"] },
              "$rate",
            ],
          },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "_id.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: "$productInfo" },
      {
        $match: {
          "productInfo.main.group": { $in: groupIds },
        },
      },
      {
        $project: {
          _id: 0,
          productId: "$_id.product",
          batch_no: "$_id.batch_no",
          exp_date: "$_id.exp_date",
          rate: 1,
          mrp: 1,
          totalInQty: 1,
          totalOutQty: 1,
          totalStock: 1,
          stockValue: 1,
          productInfo: {
            _id: "$productInfo._id",
            name: "$productInfo.name",
            code: "$productInfo.code",
            main: "$productInfo.main",
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.error("Error in getMulipleTotalProductStockByGroup:", err);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message,
    });
  }
};




exports.getMulipleTotalProductStockBySubGroup = async (req, res) => {
  const { subgroup ,location} = req.query;
  const subgroupIds = subgroup
    ? subgroup
        .split(",")
        .map((id) => id.trim())
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(id))
    : [];

  if (subgroupIds.length === 0) {
    return res.status(400).json({
      success: false,
      message: "No valid Sub group ObjectIds provided.",
    });
  }

   const matchStage = {}
 if (location && mongoose.Types.ObjectId.isValid(location)) {
      matchStage["productDetails.location"] = new mongoose.Types.ObjectId(location);
    }


  try {
    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      { $match: matchStage },
      {
        $addFields: {
          "productDetails.inQty": {
            $cond: {
              if: { $eq: [{ $type: "$productDetails.inQty" }, "string"] },
              then: { $toDouble: "$productDetails.inQty" },
              else: "$productDetails.inQty",
            },
          },
          "productDetails.outQty": {
            $cond: {
              if: { $eq: [{ $type: "$productDetails.outQty" }, "string"] },
              then: { $toDouble: "$productDetails.outQty" },
              else: "$productDetails.outQty",
            },
          },
        },
      },
      {
        $group: {
          _id: {
            product: "$productDetails.product",
            batch_no: "$productDetails.batch_no",
            exp_date: "$productDetails.exp_date",
          },
          totalInQty: {
            $sum: {
              $cond: [{ $gt: ["$productDetails.inQty", 0] }, "$productDetails.inQty", 0],
            },
          },
          totalOutQty: {
            $sum: {
              $cond: [{ $gt: ["$productDetails.outQty", 0] }, "$productDetails.outQty", 0],
            },
          },
          rate: { $first: "$productDetails.rate" },
          mrp: { $first: "$productDetails.mrp" },
        },
      },
      {
        $addFields: {
          totalStock: { $subtract: ["$totalInQty", "$totalOutQty"] },
          stockValue: {
            $multiply: [
              { $subtract: ["$totalInQty", "$totalOutQty"] },
              "$rate",
            ],
          },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "_id.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: "$productInfo" },
      {
        $match: {
          "productInfo.main.sub_group": { $in: subgroupIds },
        },
      },
      {
        $project: {
          _id: 0,
          productId: "$_id.product",
          batch_no: "$_id.batch_no",
          exp_date: "$_id.exp_date",
          rate: 1,
          mrp: 1,
          totalInQty: 1,
          totalOutQty: 1,
          totalStock: 1,
          stockValue: 1,
          productInfo: {
            _id: "$productInfo._id",
            name: "$productInfo.name",
            code: "$productInfo.code",
            main: "$productInfo.main",
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.error("Error in getMulipleTotalProductStockBySubGroup:", err);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message,
    });
  }
};


exports.getMulipleTotalProductStockByCategory = async (req, res) => {
  const { category ,location} = req.query;

  const categoryIds = category
    ? category
        .split(",")
        .map((id) => id.trim())
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(id))
    : [];

  if (categoryIds.length === 0) {
    return res.status(400).json({
      success: false,
      message: "No valid Category ObjectIds provided.",
    });
  }

   const matchStage = {}
 if (location && mongoose.Types.ObjectId.isValid(location)) {
      matchStage["productDetails.location"] = new mongoose.Types.ObjectId(location);
    }

  try {
    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
        { $match: matchStage },
      {
        $addFields: {
          "productDetails.inQty": {
            $cond: {
              if: { $eq: [{ $type: "$productDetails.inQty" }, "string"] },
              then: { $toDouble: "$productDetails.inQty" },
              else: "$productDetails.inQty",
            },
          },
          "productDetails.outQty": {
            $cond: {
              if: { $eq: [{ $type: "$productDetails.outQty" }, "string"] },
              then: { $toDouble: "$productDetails.outQty" },
              else: "$productDetails.outQty",
            },
          },
        },
      },
      {
        $group: {
          _id: {
            product: "$productDetails.product",
            batch_no: "$productDetails.batch_no",
            exp_date: "$productDetails.exp_date",
          },
          totalInQty: {
            $sum: {
              $cond: [{ $gt: ["$productDetails.inQty", 0] }, "$productDetails.inQty", 0],
            },
          },
          totalOutQty: {
            $sum: {
              $cond: [{ $gt: ["$productDetails.outQty", 0] }, "$productDetails.outQty", 0],
            },
          },
          rate: { $first: "$productDetails.rate" },
          mrp: { $first: "$productDetails.mrp" },
        },
      },
      {
        $addFields: {
          totalStock: { $subtract: ["$totalInQty", "$totalOutQty"] },
          stockValue: {
            $multiply: [
              { $subtract: ["$totalInQty", "$totalOutQty"] },
              "$rate",
            ],
          },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "_id.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: "$productInfo" },
      {
        $match: {
          "productInfo.main.category": { $in: categoryIds },
        },
      },
      {
        $project: {
          _id: 0,
          productId: "$_id.product",
          batch_no: "$_id.batch_no",
          exp_date: "$_id.exp_date",
          rate: 1,
          mrp: 1,
          totalInQty: 1,
          totalOutQty: 1,
          totalStock: 1,
          stockValue: 1,
          productInfo: {
            _id: "$productInfo._id",
            name: "$productInfo.name",
            code: "$productInfo.code",
            main: "$productInfo.main",
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.error("Error in getMulipleTotalProductStockByCategory:", err);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message,
    });
  }
};





exports.getMulipleTotalProductStockBySalt = async (req, res) => {
  const { salt ,location} = req.query;

  const saltIds = salt
    ? salt
        .split(",")
        .map((id) => id.trim())
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(id))
    : [];

  if (saltIds.length === 0) {
    return res.status(400).json({
      success: false,
      message: "No valid Salt ObjectIds provided.",
    });
  }

   const matchStage = {}
 if (location && mongoose.Types.ObjectId.isValid(location)) {
      matchStage["productDetails.location"] = new mongoose.Types.ObjectId(location);
    }


  try {
    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      { $match: matchStage },
      {
        $addFields: {
          "productDetails.inQty": {
            $cond: {
              if: { $eq: [{ $type: "$productDetails.inQty" }, "string"] },
              then: { $toDouble: "$productDetails.inQty" },
              else: "$productDetails.inQty",
            },
          },
          "productDetails.outQty": {
            $cond: {
              if: { $eq: [{ $type: "$productDetails.outQty" }, "string"] },
              then: { $toDouble: "$productDetails.outQty" },
              else: "$productDetails.outQty",
            },
          },
        },
      },
      {
        $group: {
          _id: {
            product: "$productDetails.product",
            batch_no: "$productDetails.batch_no",
            exp_date: "$productDetails.exp_date",
          },
          totalInQty: {
            $sum: {
              $cond: [{ $gt: ["$productDetails.inQty", 0] }, "$productDetails.inQty", 0],
            },
          },
          totalOutQty: {
            $sum: {
              $cond: [{ $gt: ["$productDetails.outQty", 0] }, "$productDetails.outQty", 0],
            },
          },
          rate: { $first: "$productDetails.rate" },
          mrp: { $first: "$productDetails.mrp" },
        },
      },
      {
        $addFields: {
          totalStock: { $subtract: ["$totalInQty", "$totalOutQty"] },
          stockValue: {
            $multiply: [
              { $subtract: ["$totalInQty", "$totalOutQty"] },
              "$rate",
            ],
          },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "_id.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: "$productInfo" },
      {
        $match: {
          "productInfo.product_config.generic_1": { $in: saltIds },
        },
      },
      {
        $project: {
          _id: 0,
          productId: "$_id.product",
          batch_no: "$_id.batch_no",
          exp_date: "$_id.exp_date",
          rate: 1,
          mrp: 1,
          totalInQty: 1,
          totalOutQty: 1,
          totalStock: 1,
          stockValue: 1,
          productInfo: {
            _id: "$productInfo._id",
            name: "$productInfo.name",
            code: "$productInfo.code",
            main: "$productInfo.main",
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.error("Error in getMulipleTotalProductStockBySalt:", err);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message,
    });
  }
};
