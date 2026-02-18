const mongoose = require("mongoose");
const StockMaster = require("../models/StockMasterModel");  



exports.getAllStockList = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 8,
      locationId,
      supplierId,
      hsnCode,
      batchNo,
      productName,
    } = req.query;
    const locationObjectId = locationId ? new mongoose.Types.ObjectId(locationId) : null;
    const supplierObjectId = supplierId ? new mongoose.Types.ObjectId(supplierId) : null;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;
    const pipeline = [
      {
        $match: {
          ...(locationObjectId && { "productDetails.location": locationObjectId }),
          ...(supplierObjectId && { "productDetails.supplier": supplierObjectId }),
          ...(hsnCode && { "productDetails.hsn_code": { $regex: hsnCode, $options: "i" } }),
          ...(batchNo && { "productDetails.batch_no": { $regex: batchNo, $options: "i" } }),
        },
      },
      { $unwind: "$productDetails" },
      {
        $lookup: {
          from: "pharmacyproductmasters",  
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productData",
        },
      },
      { $unwind: { path: "$productData", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "locationmasters",
          localField: "productDetails.location",
          foreignField: "_id",
          as: "locationData",

        },
      },
      { $unwind: { path: "$locationData", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "accountledgers",
          localField: "productDetails.supplier",
          foreignField: "_id",
          as: "supplierData",
        },
      },
      { $unwind: { path: "$supplierData", preserveNullAndEmptyArrays: true } },

      {
        $match: {

          ...(productName && { "productData.main.name": { $regex: productName, $options: "i" } }),

        },
      },
      { $skip: skip },
      { $limit: limitNum },
    ];

    const [result, totalCount] = await Promise.all([
      StockMaster.aggregate(pipeline),
      StockMaster.aggregate([...pipeline, { $count: "total" }]),
    ]);

    const totalDocuments = totalCount.length > 0 ? totalCount[0].total : 0;

    res.status(200).json({
      success: true,
      data: result,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalDocuments / limitNum),
        totalCount: totalDocuments,
        limit,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};


 