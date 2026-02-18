const mongoose = require('mongoose');
const StockMaster = require("../models/StockMasterModel");


exports.getMulipleTotalProductStock = async (req, res) => {
  try {
    const { refId } = req.query;
    console.log(refId, "REFID IS HERE..");

    if (!refId) {
      return res.status(400).json({
        success: false,
        message: "Missing refId parameter.",
      });
    }

    let parsedRefId;
    try {
      parsedRefId = JSON.parse(refId);
    } catch (parseError) {
      return res.status(400).json({
        success: false,
        message: "Invalid refId JSON format.",
      });
    }

    const { name, location } = parsedRefId;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Missing 'name' inside refId.",
      });
    }

    if (!location || !mongoose.Types.ObjectId.isValid(location)) {
      return res.status(400).json({
        success: false,
        message: "Missing or invalid 'location' in refId.",
      });
    }

    const productIds = name
      .split(',')
      .map(id => id.trim())
      .filter(id => mongoose.Types.ObjectId.isValid(id))
      .map(id => new mongoose.Types.ObjectId(id));

    if (productIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid ObjectIds provided.",
      });
    }

    const locationId = new mongoose.Types.ObjectId(location);

    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      {
        $match: {
          "productDetails.product": { $in: productIds },
          "productDetails.location": locationId,
        },
      },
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
          totalInQty: { $sum: "$productDetails.inQty" },
          totalOutQty: { $sum: "$productDetails.outQty" },
          rate: { $first: "$productDetails.rate" },
          mrp: { $first: "$productDetails.mrp" },
        },
      },
      {
        $addFields: {
          totalStock: { $subtract: ["$totalInQty", "$totalOutQty"] },
          stockValue: { $multiply: [{ $subtract: ["$totalInQty", "$totalOutQty"] }, "$rate"] },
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
  let groupIds = [];

  try {
    const refId = req.query.refId;

    if (!refId) {
      return res.status(400).json({
        success: false,
        message: "refId query parameter is required.",
      });
    }

    let parsedRefId;
    try {
      parsedRefId = JSON.parse(refId);
    } catch (parseError) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON in refId query parameter.",
      });
    }

    const { group, location } = parsedRefId;

    if (group) {
      groupIds = group
        .split(",")
        .map((id) => id.trim())
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(id));
    }

    if (groupIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid group ObjectIds provided.",
      });
    }

    if (!location || !mongoose.Types.ObjectId.isValid(location)) {
      return res.status(400).json({
        success: false,
        message: "Missing or invalid 'location' in refId.",
      });
    }

    const locationId = new mongoose.Types.ObjectId(location);

    console.log(groupIds, "GROUP IDS IS HERE");
    console.log(locationId, "LOCATION ID IS HERE");

    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      {
        $match: {
          "productDetails.location": locationId,
        },
      },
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
          totalInQty: { $sum: "$productDetails.inQty" },
          totalOutQty: { $sum: "$productDetails.outQty" },
          rate: { $first: "$productDetails.rate" },
          mrp: { $first: "$productDetails.mrp" },
        },
      },
      {
        $addFields: {
          totalStock: { $subtract: ["$totalInQty", "$totalOutQty"] },
          stockValue: { $multiply: [{ $subtract: ["$totalInQty", "$totalOutQty"] }, "$rate"] },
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
      {
        $unwind: {
          path: "$productInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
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
  let subgroupIds = [];

  try {
    const refId = req.query.refId;

    if (!refId) {
      return res.status(400).json({
        success: false,
        message: "refId query parameter is required.",
      });
    }

    let parsedRefId;
    try {
      parsedRefId = JSON.parse(refId);
    } catch (parseError) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON in refId query parameter.",
      });
    }

    const { sub_group, location } = parsedRefId;

    if (sub_group) {
      subgroupIds = sub_group
        .split(",")
        .map((id) => id.trim())
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(id));
    }

    if (subgroupIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid sub_group ObjectIds provided.",
      });
    }

    if (!location || !mongoose.Types.ObjectId.isValid(location)) {
      return res.status(400).json({
        success: false,
        message: "Missing or invalid 'location' in refId.",
      });
    }

    const locationId = new mongoose.Types.ObjectId(location);

    console.log(subgroupIds, "SUB GROUP IDS IS HERE");
    console.log(locationId, "LOCATION ID IS HERE");

    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      {
        $match: {
          "productDetails.location": locationId,
        },
      },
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
          totalInQty: { $sum: "$productDetails.inQty" },
          totalOutQty: { $sum: "$productDetails.outQty" },
          rate: { $first: "$productDetails.rate" },
          mrp: { $first: "$productDetails.mrp" },
        },
      },
      {
        $addFields: {
          totalStock: {
            $subtract: ["$totalInQty", "$totalOutQty"]
          },
          stockValue: {
            $multiply: [
              { $subtract: ["$totalInQty", "$totalOutQty"] },
              "$rate"
            ]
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
      {
        $unwind: {
          path: "$productInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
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
  let categoryIds = [];

  try {
    const refId = req.query.refId;

    if (!refId) {
      return res.status(400).json({
        success: false,
        message: "refId query parameter is required.",
      });
    }

    let parsedRefId;
    try {
      parsedRefId = JSON.parse(refId);
    } catch (parseError) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON in refId query parameter.",
      });
    }

    const { category, location } = parsedRefId;

    if (category) {
      categoryIds = category
        .split(",")
        .map((id) => id.trim())
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(id));
    }

    if (categoryIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid category ObjectIds provided.",
      });
    }

    if (!location || !mongoose.Types.ObjectId.isValid(location)) {
      return res.status(400).json({
        success: false,
        message: "Missing or invalid 'location' in refId.",
      });
    }

    const locationId = new mongoose.Types.ObjectId(location);

    console.log(categoryIds, "CATEGORY IDS IS HERE");
    console.log(locationId, "LOCATION ID IS HERE");

    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      {
        $match: {
          "productDetails.location": locationId,
        },
      },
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
          totalInQty: { $sum: "$productDetails.inQty" },
          totalOutQty: { $sum: "$productDetails.outQty" },
          rate: { $first: "$productDetails.rate" },
          mrp: { $first: "$productDetails.mrp" },
        },
      },
      {
        $addFields: {
          totalStock: {
            $subtract: ["$totalInQty", "$totalOutQty"],
          },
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
      {
        $unwind: {
          path: "$productInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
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
  let saltIds = [];
  try {
    const refId = req.query.refId;
    if (!refId) {
      return res.status(400).json({
        success: false,
        message: "refId query parameter is required.",
      });
    }

    let parsedRefId;
    try {
      parsedRefId = JSON.parse(refId);
    } catch (parseError) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON in refId query parameter.",
      });
    }

    const { salt, location } = parsedRefId;

    if (salt) {
      saltIds = salt
        .split(",")
        .map((id) => id.trim())
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(id));
    }

    if (saltIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid salt ObjectIds provided.",
      });
    }

    if (!location || !mongoose.Types.ObjectId.isValid(location)) {
      return res.status(400).json({
        success: false,
        message: "Missing or invalid 'location' in refId.",
      });
    }

    const locationId = new mongoose.Types.ObjectId(location);

    console.log(saltIds, "SALT IDS IS HERE");
    console.log(locationId, "LOCATION ID IS HERE");

    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      {
        $match: {
          "productDetails.location": locationId,
        },
      },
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
          totalInQty: { $sum: "$productDetails.inQty" },
          totalOutQty: { $sum: "$productDetails.outQty" },
          rate: { $first: "$productDetails.rate" },
          mrp: { $first: "$productDetails.mrp" },
        },
      },
      {
        $addFields: {
          totalStock: {
            $subtract: ["$totalInQty", "$totalOutQty"],
          },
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
      {
        $unwind: {
          path: "$productInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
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
