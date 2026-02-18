const StorePurchaseOrder = require("../models/StorePurchaseOrderModel");
const os = require("os");
const GoodReceiptNote = require("../models/StoreGoodReceiptNoteModel");
const ConsignmentReceiptNote = require("../models/StoreConsignmentReceiptModel");
const mongoose = require("mongoose");
const ObjectId = require("mongoose").Types.ObjectId;

exports.createStorePurchaseOrder = async (req, res) => {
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
    const latestOrder = await StorePurchaseOrder.findOne({}, "order_no").sort({
      createdAt: -1,
    });

    if (latestOrder && latestOrder.order_no) {
      const latestOrderNumber =
        parseInt(latestOrder.order_no.split("-")[1], 10) || 0;
      order_no = `PO-${latestOrderNumber + 1}`;
    } else {
      order_no = `PO-1`;
    }
    const purchaseOrder = await StorePurchaseOrder.create({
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

exports.getAllStorePurchaseOrder = async (req, res) => {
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

    let query = StorePurchaseOrder.find(condition, "-__v")
      .populate("location")
      .populate("supplier")
      .populate({
        path: "add_details.product",
        select: "name",
      });

    // Add sorting based on 'createdAt' field (newest first)
    query = query.sort({ createdAt: -1 }); // -1 means descending order (newest first)

    if (skip && limit) {
      query.skip(skip).limit(Number(limit)); // Add pagination
    }

    const purchaseorder = await query;
    const totalCount = await StorePurchaseOrder.countDocuments(condition);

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

exports.cancelStorePurchaseOrder = async (req, res) => {
  try {
    const { id } = req.params;
    await StorePurchaseOrder.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Purchase Order");
  }
};

exports.deleteStorePurchaseOrder = async (req, res) => {
  try {
    const { id } = req.params;
    await StorePurchaseOrder.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Purchase Order");
  }
};

exports.updateStorePurchaseOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const purchaseOrder = await StorePurchaseOrder.findByIdAndUpdate(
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

exports.getAllStoreGrncntSearchDetails = async (req, res) => {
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




exports.getStorePurchaseOrderPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    if (!refId) throw new Error("REF ID not found");
    const [data] = await StorePurchaseOrder.aggregate([
      { $match: { _id: new ObjectId(refId), status: "active" } },
      {
        $addFields: {
          add_details: {
            $cond: {
              if: { $isArray: "$add_details" },
              then: "$add_details",
              else: [],
            },
          },
        },
      },
      {
        $lookup: {
          from: "storeproductmasters",
          localField: "add_details.product",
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
        $lookup: {
          from: "accountledgers",
          localField: "supplier",
          foreignField: "_id",
          as: "supplierInfo",
        },
      },
      {
        $unwind: {
          path: "$supplierInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "location",
          foreignField: "_id",
          as: "locationInfo",
        },
      },
      {
        $unwind: {
          path: "$locationInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          productDetails: {
            $map: {
              input: "$add_details",
              as: "product",
              in: {
                product: "$$product.product",
                productName: "$productInfo.name",
                order_qty: "$$product.order_qty",
                free_qty: "$$product.free_qty",
                total_qty: "$$product.total_qty",
                rate: "$$product.rate",
                amount: "$$product.amount",
                disc_percent: "$$product.disc_percent",
                dis_amt: "$$product.dis_amt",
                taxable: "$$product.taxable",
                hsn_code: "$$product.hsn_code",
                mrp: "$productInfo.mrp",
                gst: "$$product.gst",
                sgst: "$$product.sgst",
                cgst: "$$product.cgst",
                igst: "$$product.igst",
                net_amt: "$$product.net_amt",
                packing: "$$product.packing",
                batch_no: "$$product.batch_no",
                exp_date: "$$product.exp_date",
                mfg_date: "$$product.mfg_date",
                tax_percentage: "$productInfo.tax_percentage",
                code_alias: "$productInfo.code_alias",
              },
            },
          },
        },
      },
    ]);
    if (!data) {
      return res
        .status(404)
        .json({ success: false, message: "Purchase order not found" });
    }
    const result = {
      orderNo: data?.order_no || "-",
      refNo: data?.ref_no || "-",
      amdNo: data?.amd_no || "-",
      date: data?.date || "-",
      type: data?.type || "-",
      supplier: data?.supplier || "-",
      location: data?.location || "-",
      delDate: data?.del_date || "-",
      delMode: data?.del_mode || "-",
      carrier: data?.carrier || "-",
      currency: data?.currency || "-",
      exRate: data?.ex_rate || 0,
      productType: data?.product_type || "-",
      totalQty: data?.total_qty || 0,
      totalAmt: data?.total_amt || 0,
      roundOff: data?.round_off || 0,
      netAmt: data?.net_amt || 0,
      remarks: data?.remarks || "-",
      supplier: data?.supplierInfo,
      location: data?.locationInfo,
      productDetails: data?.productDetails || [],
    };
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to get Purchase Order Print");
  }
};
