const StoreStockMaster = require("../models/StoreStockMasterModel");
const StoreProductMasterModel = require("../models/StoreProductMasterModel");
const StoreGoodReceiptNoteModel = require("../models/StoreGoodReceiptNoteModel");
const StoreConsignmentReceiptModel = require("../models/StoreConsignmentReceiptModel");
const mongoose = require("mongoose");
const {
  parseExcelData,
} = require("../service/bulkImportGeneralStoreStockMaster");
const os = require("os");

exports.addStoreStockMaster = async (req, res) => {
  try {
    const deviceName = os.hostname();
    const { invoice_no, productDetails, createdBy } = req.body;
    if (!Array.isArray(productDetails) || productDetails.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Product details must be provided." });
    }
    for (let product of productDetails) {
      const { cnt } = product;
      if (cnt) {
        const goodReceiptNote = await StoreGoodReceiptNoteModel.findOne({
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
        const ConsignmentReceipt = await StoreConsignmentReceiptModel.findOne({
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
    const stock = await StoreStockMaster.create({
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
    console.error("Error:", err);
    res.status(400).send("Failed to create Stock Master");
  }
};

exports.getAllStoreStockMaster = async (req, res) => {
  try {
    const data = await StoreStockMaster.find({}, "-__v")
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

exports.getStoreStockMasterDropdown = async (req, res) => {
  try {
    const { limit, name } = req.query;
    const filter = { status: { $ne: "inactive" } };
    let productFilter = {};

    if (name) {
      // Ensure exact match (case insensitive)
      productFilter["name"] = { $regex: name, $options: "i" }; // Strict matching
    }

    const matchingProducts = await StoreProductMasterModel.find(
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
    let query = StoreStockMaster.find(filter)
      .populate("productDetails.product")
      .populate("productDetails.supplier");

    if (parsedLimit) {
      query = query.limit(parsedLimit);
    }

    const data = await query;
    const flattenedData = [];

    // Flatten the data correctly
    data.forEach((stockMaster) => {
      stockMaster.productDetails.forEach((productDetail) => {
        flattenedData.push({
          _id: stockMaster._id,
          createdBy: stockMaster.createdBy,
          createdByDevice: stockMaster.CreatedByDevice,
          createdAt: stockMaster.createdAt,
          batch_no: productDetail.batch_no,
          bill_qty: productDetail.bill_qty,
          cnt: productDetail.cnt,
          conversion: productDetail.conversion,
          dis_amt: productDetail.dis_amt,
          dis_percent: productDetail.dis_percent,
          exp_date: productDetail.exp_date,
          free_qty: productDetail.free_qty,
          gst: productDetail.gst,
          mfg_date: productDetail.mfg_date,
          mrp: productDetail.mrp,
          packing: productDetail.packing,
          rate: productDetail.rate,
          total_qty: productDetail.total_qty,
          product: productDetail.product,
          supplier: productDetail.supplier,
        });
      });
    });

    res.status(200).json({
      success: true,
      data: flattenedData,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getStoreStockAddDetails = async (req, res) => {
  try {
    // Fetch consignment data excluding inactive entries
    const consignmentData = await StoreStockMaster.find(
      { status: { $ne: "inactive" } },
      "supplier cnt createdAt _id location productDetails"
    )
      .lean()
      .populate({
        path: "productDetails.product",
        select: "name", // Include only the 'name' field from productMaster
        model: "storeproductmaster",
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

exports.getTotalStoreStocks = async (req, res) => {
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

    // Add match condition to filter based on the product ID
    filter.push({
      $match: {
        "productDetails.product": sanitizedName,
      },
    });
  }

  const parsedLimit = limit ? parseInt(limit) : null;

  try {
    let query = StoreStockMaster.aggregate([
      { $unwind: "$productDetails" }, // Unwind the productDetails array
      ...filter,
      {
        $group: {
          _id: {
            product: "$productDetails.product", // Group by product ID
            batch_no: "$productDetails.batch_no", // Also group by batch number
          },
          totalQuantity: { $sum: "$productDetails.total_qty" }, // Sum total quantity per batch
          productDetails: { $first: "$productDetails" }, // Get the product details for each batch
        },
      },
      {
        $lookup: {
          from: "pharmacywarehouses", // The collection to join with
          localField: "productDetails.location", // The field in productDetails (ObjectId)
          foreignField: "_id", // The field in locationmasters to match with
          as: "locationDetails", // Name of the array field to store joined data
        },
      },
      {
        $unwind: {
          path: "$locationDetails", // Unwind the locationDetails array after the lookup
          preserveNullAndEmptyArrays: true, // Keep results even if there's no matching location
        },
      },
      {
        $lookup: {
          from: "storeproductmasters", // The collection to populate product details from
          localField: "productDetails.product", // The field in productDetails (ObjectId)
          foreignField: "_id", // The field in pharmacyproductmasters to match with
          as: "productDetails.productInfo", // Name of the array field to store the populated data
        },
      },
      {
        $unwind: {
          path: "$productDetails.productInfo", // Unwind the populated productInfo field
          preserveNullAndEmptyArrays: true, // Keep results even if there's no matching product
        },
      },
      {
        $lookup: {
          from: "accountledgers", // The collection to populate product details from
          localField: "productDetails.supplier", // The field in productDetails (ObjectId)
          foreignField: "_id", // The field in pharmacyproductmasters to match with
          as: "productDetails.supplier", // Name of the array field to store the populated data
        },
      },
      {
        $unwind: {
          path: "$productDetails.supplier", // Unwind the populated productInfo field
          preserveNullAndEmptyArrays: true, // Keep results even if there's no matching product
        },
      },
      {
        $lookup: {
          from: "storepurchaseuoms", // The collection to join with
          localField: "productDetails.productInfo.purchasing_unit", // The field in productInfo.main (ObjectId)
          foreignField: "_id", // The field in purchaseuoms to match with
          as: "productDetails.productInfo.purchasing_unit_info", // Name of the array field to store the populated data
        },
      },
      {
        $unwind: {
          path: "$productDetails.productInfo.purchasing_unit_info", // Unwind the populated purchasing_unit_info field
          preserveNullAndEmptyArrays: true, // Keep results even if there's no matching purchasing unit
        },
      },
      {
        $project: {
          _id: 0,
          product: "$_id.product",
          batch_no: "$_id.batch_no",
          totalQuantity: 1,
          location: {
            _id: "$locationDetails._id",
            location: "$locationDetails.warehouse_name", // Adjust based on actual field names in locationmasters
          },
          productDetails: {
            product: 1,
            packing: 1,
            gst: 1,
            batch_no: 1,
            exp_date: 1,
            unit: 1,
            cnt: 1,
            total_qty: 1,
            bill_qty: 1,
            free_qty: 1,
            rate: 1,
            conversion: 1,
            dis_per: 1,
            dis_amt: 1,
            mrp: 1,
            productInfo: 1, // Include the populated product details
            supplier: 1,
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


exports.getStoreStockMasterDetails = async (req, res) => {
  try {
    const data = await StoreStockMaster.find({ status: { $ne: "inactive" } }, "-__v")
      .populate("productDetails.product")
      .populate("productDetails.supplier");
    const seenProductIds = new Set();
    const filteredData = data.map((entry) => {
      const uniqueProductDetails = entry.productDetails.filter(
        (productDetail) => {
          if (seenProductIds.has(productDetail.product._id.toString())) {
            return false;
          }
          seenProductIds.add(productDetail.product._id.toString());
          return true;
        }
      );
      return { ...entry.toObject(), productDetails: uniqueProductDetails };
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


// Bulk import products from Excel
exports.bulkImport = async (req, res) => {
  try {
    const file = req.file;

    // Parse Excel Data
    const parsedData = await parseExcelData(file);

    // Fetch all products by name from PharmacyProductMaster
    const productNames = parsedData.map((item) => item.product);
    const products = await StoreProductMasterModel.find({
      name: { $in: productNames.map((name) => new RegExp(name, "i")) },
    });
    console.log(products);

    // Find any products that are not in the PharmacyProductMaster collection
    const missingProducts = productNames.filter(
      (name) =>
        !products.some(
          (product) =>
            product.main.name &&
            product.main.name.toLowerCase() === name.toLowerCase()
        )
    );

    console.log(missingProducts.length);

    if (missingProducts.length > 0) {
      // Send the missing products as an Excel file for download
      const missingExcel = generateMissingProductExcel(missingProducts);
      return res.status(200).send({
        message: "Some products are missing in the database",
        missingProductsExcel: missingExcel,
      });
    }

    // Create stock entries in bulk
    const stockData = parsedData.map((item) => ({
      productDetails: [
        {
          product: products.find(
            (product) => product.main.name === item.product
          )._id,
          cnt: item.cnt,
          hsn_code: item.hsn_code,
          mrp: item.mrp,
          supplier: item.supplier, // Assume you have corresponding supplier ID
          unit: item.unit,
          bill_qty: item.bill_qty,
          packing: item.packing,
          free_qty: item.free_qty,
          rate: item.rate,
          gst: item.gst,
          dis_amt: item.dis_amt,
          dis_percent: item.dis_percent,
          batch_no: item.batch_no,
          total_qty: item.total_qty,
          mfg_date: new Date(item.mfg_date),
          exp_date: new Date(item.exp_date),
        },
      ],
      createdBy: "Admin Bulk", // Set appropriately
      organisation: "Organisation Admin", // Set appropriately
      CreatedByDevice: "Admin bulk", // Set appropriately
    }));

    // Insert stock data into the StockMaster collection
    await StoreStockMaster.insertMany(stockData);

    res.status(200).send("File uploaded and data imported successfully!");
  } catch (error) {
    res.status(400).send(`Error: ${error.message}`);
  }
};

// Helper function to generate missing product Excel
const path = require("path");
const fs = require("fs");
const XLSX = require("xlsx");

async function generateMissingProductExcel(missingProducts) {
  // Define the file path
  const missingProductsFilePath = path.join(
    __dirname,
    "uploads",
    "missingProducts.xlsx"
  );

  // Check if the file already exists
  if (fs.existsSync(missingProductsFilePath)) {
    // Optionally, delete the old file before creating a new one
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

  return missingProductsFilePath; // Return the file path for later use
}
