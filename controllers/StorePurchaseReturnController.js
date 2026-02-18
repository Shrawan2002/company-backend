const StorePurchaseReturn = require("../models/StorePurchaseReturnModel");
const os = require("os");
const StoreStockMaster = require("../models/StoreStockMasterModel");
const mongoose = require("mongoose");

exports.createStorePurchaseReturn = async (req, res) => {
  try {
    const { add_details = [], ...billDetails } = req.body;
    const deviceName = os.hostname();
    if (!Array.isArray(add_details)) {
      return res
        .status(400)
        .json({ success: false, message: "add_details must be an array" });
    }
    const latestRetNo = await StorePurchaseReturn.findOne().sort({
      ret_no: -1,
    });
    const nextRetNo = latestRetNo ? latestRetNo.ret_no + 1 : 1;

    // Process the add_details to calculate total_qty and per_piece_rate
    const updatedAddDetails = add_details.map((item) => {
      const rqty = item.rqty || 0;
      const packing = item.packing || 1;
      const conversion = item.conversion || 1;
      const total_qty = rqty * packing * conversion;
      const per_piece_rate = total_qty > 0 ? item.net_amt / total_qty : 0;
      return {
        ...item,
        total_qty,
        per_piece_rate,
      };
    });
    const consignmentReturn = await StorePurchaseReturn.create({
      ...billDetails,
      ret_no: nextRetNo,
      add_details: updatedAddDetails,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    // After consignment return creation, update StockMaster by subtracting total_qty
    for (const item of updatedAddDetails) {
      const productId = item.product; // Assuming 'product' is the ID of the product in StockMaster

      // Convert productId to ObjectId using 'new' keyword for ObjectId conversion
      const productObjectId = new mongoose.Types.ObjectId(productId);

      const totalQtyToSubtract = item.total_qty;

      // Find the corresponding StockMaster document where the product matches in productDetails array
      const stockMaster = await StoreStockMaster.findOne({
        "productDetails.product": productObjectId,
      });

      if (stockMaster) {
        // Find the specific product detail inside the productDetails array
        const productDetail = stockMaster.productDetails.find(
          (detail) => detail.product.toString() === productObjectId.toString()
        );

        if (productDetail) {
          // Subtract the total_qty from the productDetail's total_qty field
          const newTotalQty = productDetail.total_qty - totalQtyToSubtract;

          // Ensure that total_qty doesn't go negative
          if (newTotalQty < 0) {
            return res.status(400).json({
              success: false,
              message: `Insufficient stock for product ${item.product}`,
            });
          }

          // Update the StockMaster document with the new total_qty for the specific product
          productDetail.total_qty = newTotalQty;

          // Save the updated StockMaster document
          await stockMaster.save();
        } else {
          return res.status(404).json({
            success: false,
            message: `Product ${productId} not found in StockMaster`,
          });
        }
      } else {
        return res.status(404).json({
          success: false,
          message: `StockMaster document for product ${productId} not found`,
        });
      }
    }
    res.status(200).json({
      success: true,
      data: consignmentReturn,
      message: "Purchase Return Created Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Create Purchase Return");
  }
};

exports.getAllStorePurchaseReturn = async (req, res) => {
  try {
    const data = await StorePurchaseReturn.find({}, "-__v")
      .populate("location")
      .populate("supplier")
      .populate({
        path: "add_details.product",
        select: "name",
        model: "storeproductmaster",
      });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelStorePurchaseReturn = async (req, res) => {
  try {
    const { id } = req.params;
    await StorePurchaseReturn.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Purchase Return");
  }
};

exports.deleteStorePurchaseReturn = async (req, res) => {
  try {
    const { id } = req.params;
    await StorePurchaseReturn.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Purchase Return");
  }
};

exports.updateStorePurchaseReturn = async (req, res) => {
  try {
    const { id } = req.params;
    const consignment = await StorePurchaseReturn.findByIdAndUpdate(id, {
      ...req.body,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...consignment.toJSON(), ...req.body, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Purchase Return");
  }
};

exports.StorePurchaseReturndropdown = async (req, res) => {
  try {
    const data = await StorePurchaseReturn.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
