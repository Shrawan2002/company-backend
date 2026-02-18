const mongoose = require('mongoose');
const StockMaster = require("../models/StockMasterModel");

exports.getMulipleTotalProductStock = async (req, res) => {
  try {
    const { refId } = req.query;
    console.log("Received refId:", refId);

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

    const { name, location, from_date, to_date } = parsedRefId;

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

    if (!from_date || !to_date) {
      return res.status(400).json({
        success: false,
        message: "Missing 'from_date' or 'to_date' in refId.",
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

    const fromDate = new Date(from_date);
    fromDate.setHours(0, 0, 0, 0);
    const toDate = new Date(to_date);
    toDate.setHours(23, 59, 59, 999);

    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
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
          "productDetails.type": {
            $ifNull: ["$productDetails.type", "Unknown"]
          }
        }
      },
      {
        $match: {
          "productDetails.product": { $in: productIds },
          "productDetails.location": locationId,
          "productDetails.date": { $gte: fromDate, $lte: toDate }
        }
      },
      {
        $group: {
          _id: "$productDetails.product", // ✅ Group only by product
          totalInQty: { $sum: "$productDetails.inQty" },
          totalOutQty: { $sum: "$productDetails.outQty" },
          transactions: {
            $push: {
              doc_no: "$doc_no",
              inQty: "$productDetails.inQty",
              outQty: "$productDetails.outQty",
              purRate: "$productDetails.purRate",
              saleRate: "$productDetails.saleRate",
              purAmount: "$productDetails.purAmount",
              saleAmount: "$productDetails.saleAmount",
              type: "$productDetails.type",
              batch_no: "$productDetails.batch_no",
              exp_date: "$productDetails.exp_date",
              mrp: "$productDetails.mrp",
              gst: "$productDetails.gst",
              date: "$productDetails.date",
              createdAt: "$createdAt"
            },
          },
        },
      },
      {
        $addFields: {
          totalStock: { $subtract: ["$totalInQty", "$totalOutQty"] },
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
          totalInQty: 1,
          totalOutQty: 1,
          totalStock: 1,
          transactions: 1,
          productInfo: {
            _id: "$productInfo._id",
            name: "$productInfo.name",
            code: "$productInfo.code",
            main: "$productInfo.main",
          },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      data: result,
    });

  } catch (err) {
    console.error("Error in getMulipleTotalProductStock:", err);
    return res.status(500).json({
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
          _id: "$productDetails.product", // ✅ group only by product
          totalInQty: { $sum: "$productDetails.inQty" },
          totalOutQty: { $sum: "$productDetails.outQty" },
          transactions: {
            $push: {
              doc_no: "$doc_no",
              inQty: "$productDetails.inQty",
              outQty: "$productDetails.outQty",
              purRate: "$productDetails.purRate",
              saleRate: "$productDetails.saleRate",
              purAmount: "$productDetails.purAmount",
              saleAmount: "$productDetails.saleAmount",
              type: "$productDetails.type",
              batch_no: "$productDetails.batch_no",
              exp_date: "$productDetails.exp_date",
              mrp: "$productDetails.mrp",
              gst: "$productDetails.gst",
              date: "$productDetails.date",
              createdAt: "$createdAt"
            }
          }
        }
      },
      {
        $addFields: {
          totalStock: { $subtract: ["$totalInQty", "$totalOutQty"] },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "_id",
          foreignField: "_id",
          as: "productInfo"
        }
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
          productId: "$_id",
          totalInQty: 1,
          totalOutQty: 1,
          totalStock: 1,
          transactions: 1,
          productInfo: {
            _id: "$productInfo._id",
            name: "$productInfo.name",
            code: "$productInfo.code",
            main: "$productInfo.main"
          }
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      data: result,
    });

  } catch (err) {
    console.error("Error in getMulipleTotalProductStockByGroup:", err);
    return res.status(500).json({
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
          "productDetails.type": {
            $ifNull: ["$productDetails.type", "Unknown"]
          }
        },
      },
      {
        $group: {
          _id: "$productDetails.product",
          totalInQty: { $sum: "$productDetails.inQty" },
          totalOutQty: { $sum: "$productDetails.outQty" },
          transactions: {
            $push: {
              doc_no: "$doc_no",
              inQty: "$productDetails.inQty",
              outQty: "$productDetails.outQty",
              purRate: "$productDetails.purRate",
              saleRate: "$productDetails.saleRate",
              purAmount: "$productDetails.purAmount",
              saleAmount: "$productDetails.saleAmount",
              type: "$productDetails.type",
              batch_no: "$productDetails.batch_no",
              exp_date: "$productDetails.exp_date",
              mrp: "$productDetails.mrp",
              gst: "$productDetails.gst",
              date: "$productDetails.date",
              createdAt: "$createdAt"
            }
          }
        }
      },
      {
        $addFields: {
          totalStock: { $subtract: ["$totalInQty", "$totalOutQty"] },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "_id",
          foreignField: "_id",
          as: "productInfo"
        }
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
          productId: "$_id",
          totalInQty: 1,
          totalOutQty: 1,
          totalStock: 1,
          transactions: 1,
          productInfo: {
            _id: "$productInfo._id",
            name: "$productInfo.name",
            code: "$productInfo.code",
            main: "$productInfo.main"
          }
        }
      }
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
          "productDetails.type": {
            $ifNull: ["$productDetails.type", "Unknown"]
          }
        },
      },
      {
        $group: {
          _id: "$productDetails.product",
          totalInQty: { $sum: "$productDetails.inQty" },
          totalOutQty: { $sum: "$productDetails.outQty" },
          transactions: {
            $push: {
              doc_no: "$doc_no",
              inQty: "$productDetails.inQty",
              outQty: "$productDetails.outQty",
              purRate: "$productDetails.purRate",
              saleRate: "$productDetails.saleRate",
              purAmount: "$productDetails.purAmount",
              saleAmount: "$productDetails.saleAmount",
              type: "$productDetails.type",
              batch_no: "$productDetails.batch_no",
              exp_date: "$productDetails.exp_date",
              mrp: "$productDetails.mrp",
              gst: "$productDetails.gst",
              date: "$productDetails.date",
              createdAt: "$createdAt"
            }
          }
        }
      },
      {
        $addFields: {
          totalStock: { $subtract: ["$totalInQty", "$totalOutQty"] },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "_id",
          foreignField: "_id",
          as: "productInfo"
        }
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
          productId: "$_id",
          totalInQty: 1,
          totalOutQty: 1,
          totalStock: 1,
          transactions: 1,
          productInfo: {
            _id: "$productInfo._id",
            name: "$productInfo.name",
            code: "$productInfo.code",
            main: "$productInfo.main"
          }
        }
      }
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
          "productDetails.type": {
            $ifNull: ["$productDetails.type", "Unknown"]
          }
        },
      },
      {
        $group: {
          _id: "$productDetails.product",
          totalInQty: { $sum: "$productDetails.inQty" },
          totalOutQty: { $sum: "$productDetails.outQty" },
          transactions: {
            $push: {
              doc_no: "$doc_no",
              inQty: "$productDetails.inQty",
              outQty: "$productDetails.outQty",
              purRate: "$productDetails.purRate",
              saleRate: "$productDetails.saleRate",
              purAmount: "$productDetails.purAmount",
              saleAmount: "$productDetails.saleAmount",
              type: "$productDetails.type",
              batch_no: "$productDetails.batch_no",
              exp_date: "$productDetails.exp_date",
              mrp: "$productDetails.mrp",
              gst: "$productDetails.gst",
              date: "$productDetails.date",
              createdAt: "$createdAt"
            }
          }
        }
      },
      {
        $addFields: {
          totalStock: { $subtract: ["$totalInQty", "$totalOutQty"] }
        }
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "_id",
          foreignField: "_id",
          as: "productInfo"
        }
      },
      {
        $unwind: {
          path: "$productInfo",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $match: {
          "productInfo.product_config.generic_1": { $in: saltIds }
        }
      },
      {
        $project: {
          _id: 0,
          productId: "$_id",
          totalInQty: 1,
          totalOutQty: 1,
          totalStock: 1,
          transactions: 1,
          productInfo: {
            _id: "$productInfo._id",
            name: "$productInfo.name",
            code: "$productInfo.code",
            main: "$productInfo.main",
            product_config: "$productInfo.product_config"
          }
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      data: result,
    });

  } catch (err) {
    console.error("Error in getMulipleTotalProductStockBySalt:", err);
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message,
    });
  }
};
