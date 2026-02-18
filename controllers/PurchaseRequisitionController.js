const PurchaseRequisition = require("../models/PurchaseRequisitionModel");
const mongoose = require("mongoose");
const os = require("os");

exports.createPurchaseRequisition = async (req, res) => {
  try {
    const { add_details = [], ...purchaseOrders } = req.body;
    const deviceName = os.hostname();
    if (!Array.isArray(add_details)) {
      return res
        .status(400)
        .json({ success: false, message: "add_details must be an array" });
    }
    let req_no;
    const latestPurchaseRequisiton = await PurchaseRequisition.findOne({}, "req_no").sort({
      createdAt: -1,
    });

    if (latestPurchaseRequisiton && latestPurchaseRequisiton.req_no) {
      const latestOrderNumber =
        parseInt(latestPurchaseRequisiton.req_no.split("-")[1], 10) || 0;
      req_no = `PR-${latestOrderNumber + 1}`;
    } else {
      req_no = `PR-1`;
    }
    const purchaseOrder = await PurchaseRequisition.create({
      ...purchaseOrders,
      add_details,
      req_no,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    res.status(200).json({
      success: true,
      data: purchaseOrder,
      message: "Purchase Requisition Created Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Create Purchase Requisition");
  }
};

exports.getAllPurchaseRequisition = async (req, res) => {
  try {
    const { req_no, page, limit } = req.query;
    const condition = {};
    if (req_no) {
      const sanitizedOrderNo = req_no;
      condition["req_no"] = { $regex: sanitizedOrderNo, $options: "i" }; 
    }
    let skip;
    if (page && limit) {
      skip = (page - 1) * limit;
    }

    let query = PurchaseRequisition.find(condition, "-__v")
      .populate("location")
      .populate("supplier")
      .populate({
        path: "add_details.product",
        select: "main.name",
      });
    query = query.sort({ createdAt: -1 }); 

    if (skip && limit) {
      query.skip(skip).limit(Number(limit)); // Add pagination
    }

    const purchaseorder = await query;
    const totalCount = await PurchaseRequisition.countDocuments(condition);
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

exports.cancelPurchaseRequisition = async (req, res) => {
  try {
    const { id } = req.params;
    await PurchaseRequisition.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Purchase Order");
  }
};

exports.deletePurchaseRequisition = async (req, res) => {
  try {
    const { id } = req.params;
    await PurchaseRequisition.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Purchase Requisition");
  }
};

exports.updatePurchaseRequisition = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const purchaseRequisition = await PurchaseRequisition.findByIdAndUpdate(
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
      data: { purchaseRequisition, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Purchase Requisition");
  }
};

