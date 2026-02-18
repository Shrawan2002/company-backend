const PurchaseOrder = require("../models/PurchaseOrderModel");
const os = require("os");
const GoodReceiptNote = require("../models/GoodReceiptNoteModel");
const ConsignmentReceiptNote = require("../models/ConsignmentReceiptModel");
const StockMaster = require("../models/StockMasterModel")
const mongoose = require("mongoose");

exports.createPurchaseOrder = async (req, res) => {
  try {
    const { add_details = [], ...purchaseOrders } = req.body;
    const deviceName = os.hostname();
    if (!Array.isArray(add_details)) {
      return res
        .status(400)
        .json({ success: false, message: "add_details must be an array" });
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
    let cnt;
    const latestOrder = await PurchaseOrder.findOne({}, "order_no").sort({
      createdAt: -1,
    });

    if (latestOrder && latestOrder.order_no) {
      const latestOrderNumber =
        parseInt(latestOrder.order_no.split("-")[1], 10) || 0;
      order_no = `PO-${latestOrderNumber + 1}`;
    } else {
      order_no = `PO-1`;
    }
    const purchaseOrder = await PurchaseOrder.create({
      ...purchaseOrders,
      add_details: updatedAddDetails,
      order_no,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    res.status(200).json({
      success: true,
      data: purchaseOrder,
      message: "Purchase Order Created Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Create Purchase Order ");
  }
};

exports.getAllPurchaseOrder = async (req, res) => {
  try {
    const { order_no, page, limit } = req.query;
    const condition = {};
    if (order_no) {
      // Sanitize the order_no by removing non-alphanumeric characters
      const sanitizedOrderNo = order_no;
      condition["order_no"] = { $regex: sanitizedOrderNo, $options: "i" }; // Case-insensitive search
    }

    let skip;
    if (page && limit) {
      skip = (page - 1) * limit;
    }

    let query = PurchaseOrder.find(condition, "-__v")
      .populate("location")
      .populate("supplier")
      .populate({
        path: "add_details.product",
        select: "main.name",
      });

    // Add sorting based on 'createdAt' field (newest first)
    query = query.sort({ createdAt: -1 }); // -1 means descending order (newest first)

    if (skip && limit) {
      query.skip(skip).limit(Number(limit)); // Add pagination
    }

    const purchaseorder = await query;
    const totalCount = await PurchaseOrder.countDocuments(condition);

    res.status(200).json({
      success: true,
      data: purchaseorder,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(totalCount / limit),
        totalCount: totalCount,
        limit: Number(limit),
      },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelPurchaseOrder = async (req, res) => {
  try {
    const { id } = req.params;
    await PurchaseOrder.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Purchase Order");
  }
};

exports.deletePurchaseOrder = async (req, res) => {
  try {
    const { id } = req.params;
    await PurchaseOrder.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Purchase Order");
  }
};

exports.updatePurchaseOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const purchaseOrder = await PurchaseOrder.findByIdAndUpdate(
      id,
      {
        ...updateData,
        status: "active",
        updatedAt: new Date(),
        updatedByDevice,
      },
      { new: true }
    );
    res.status(200).json({
      success: true,
      data: { purchaseOrder, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Purchase Order");
  }
};

exports.getAllGrncntSearchDetails = async (req, res) => {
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
    let goodReceiptQuery = GoodReceiptNote.find(filter)
      .populate("location")
      .populate("supplier")
      .populate({
        path: "add_details.product",
        select: "main.name",
      });
    let consignmentReceiptQuery = ConsignmentReceiptNote.find(filter)
      .populate("location")
      .populate("supplier")
      .populate({
        path: "add_details.product",
        select: "main.name",
      });

    if (parsedLimit) {
      goodReceiptQuery = goodReceiptQuery.limit(parsedLimit);
      consignmentReceiptQuery = consignmentReceiptQuery.limit(parsedLimit);
    }
    const [goodReceiptData, consignmentReceiptData] = await Promise.all([
      goodReceiptQuery,
      consignmentReceiptQuery,
    ]);
    const mergedData = [...goodReceiptData, ...consignmentReceiptData];
    const filteredData = mergedData.map((receipt) => {
      receipt.add_details = receipt.add_details.filter(
        (detail) =>
          detail.product &&
          detail.product._id.toString() === sanitizedName.toString()
      );
      return receipt;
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




exports.getAllPurchaseOrderDropdownAccordingtoSupplier = async (req, res) => {
  try {
    const { supplier, page, limit, order_no } = req.query;
    const condition = {};

    if (supplier) {
      condition.supplier = supplier;
    }
    if (order_no) {
      condition.order_no = order_no;
    }

    const usedPONumbersResult = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      {
        $group: {
          _id: null,
          usedPONos: { $addToSet: "$productDetails.po_no" },
        },
      },
    ]);
    const usedPONumbers = usedPONumbersResult[0]?.usedPONos || [];
    condition.order_no = { ...condition.order_no, $nin: usedPONumbers };
    let skip;
    if (page && limit) {
      skip = (page - 1) * limit;
    }
    let query = PurchaseOrder.find(condition)
      .populate("location")
      .populate("supplier")
      .populate({
        path: "add_details.product",
        select: "main.name",
      })
      .sort({ createdAt: -1 });

    if (skip && limit) {
      query.skip(skip).limit(Number(limit));
    }

    const purchaseorder = await query;
    const totalCount = await PurchaseOrder.countDocuments(condition);

    res.status(200).json({
      success: true,
      data: purchaseorder,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(totalCount / limit),
        totalCount: totalCount,
        limit: Number(limit),
      },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};




exports.getAllPurchaseOrderDropdownAccordingtoOrderno = async (req, res) => {
  try {
    const { order_no, page = 1, limit = 10 } = req.query;

    // If order_no is not provided, return empty result set
    if (!order_no) {
      return res.status(200).json({
        success: true,
        data: [],
        pagination: {
          currentPage: Number(page),
          totalPages: 0,
          totalCount: 0,
          limit: Number(limit),
        },
      });
    }

    const condition = { order_no };
    const skip = (page - 1) * limit;

    let query = PurchaseOrder.find(condition)
      .populate("location")
      .populate("supplier")
      .populate({
        path: "add_details.product",
        select: "main.name main.conversion main.hsn_code",
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const purchaseorder = await query;
    const totalCount = await PurchaseOrder.countDocuments(condition);

    res.status(200).json({
      success: true,
      data: purchaseorder,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(totalCount / limit),
        totalCount,
        limit: Number(limit),
      },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
