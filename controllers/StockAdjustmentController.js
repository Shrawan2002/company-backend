const StockAdjustment = require("../models/StockAdjustmentModel");
const StockMaster = require("../models/StockMasterModel");
const os = require("os");



exports.createStockAdjustment = async (req, res) => {
  try {
    const { add_details = [], ...restBody } = req.body;
    const deviceName = os.hostname();
    if (!Array.isArray(add_details)) {
      return res.status(400).json({
        success: false,
        message: "add_details must be an array",
      });
    }
    const latestAdjustment = await StockAdjustment.findOne({})
      .sort({ adjustment_no: -1 })
      .select("adjustment_no");
    let nextAdjustmentNo = "SA-1"; 
    if (latestAdjustment && latestAdjustment.adjustment_no) {
      const lastNumber = parseInt(
        latestAdjustment.adjustment_no.toString().replace("SA-", ""),
        10
      );
      const incrementedNumber = isNaN(lastNumber) ? 1 : lastNumber + 1;
      nextAdjustmentNo = `SA-${incrementedNumber}`;
    }
    const stockAdjustment = await StockAdjustment.create({
      ...restBody,
      add_details,
      adjustment_no: nextAdjustmentNo,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    return res.status(200).json({
      success: true,
      data: stockAdjustment,
      message: "Stock Adjustment Created Successfully",
    });
  } catch (err) {
    console.error("Error creating stock adjustment:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to Create Stock Adjustment",
    });
  }
};



exports.getAllStockAdjustment = async (req, res) => {
  try {
    const { name, limit } = req.query;
    const condition = {};
    if (name) {
      const regex = { $regex: name, $options: "i" };
      condition["$or"] = [{ adjustment_no: regex }];
    }
    let query = StockAdjustment.find(condition)
      .populate("location")
      .populate({
        path: "add_details.product",
        select: "main.name",
      })
       .populate({
        path: "add_details.location",
        select: "warehouse_name",
      });
    query = query.sort({ createdAt: -1 });
    if (limit) {
      const pageLimit = parseInt(limit);
      query = query.limit(pageLimit);
    }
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




exports.updateStockAdjustment = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, add_details = [], ...updateData } = req.body;
    if (!Array.isArray(add_details)) {
      return res.status(400).json({
        success: false,
        message: "add_details must be an array",
      });
    }
    const updateStockAdjustment = await StockAdjustment.findByIdAndUpdate(
      id,
      {
        ...updateData,
        add_details, 
        status: "active",
        updatedAt: new Date(),
        updatedByDevice,
      },
      { new: true }
    );

    if (!updateStockAdjustment) {
      return res.status(404).json({
        success: false,
        message: "Failed to update Stock Adjustment",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Stock Adjustment updated successfully",
      data: updateStockAdjustment,
    });

  } catch (err) {
    console.error("Error updating Stock Adjustment:", err);
    return res.status(400).json({
      success: false,
      message: "Failed to update Stock Adjustment",
    });
  }
};


exports.cancelStockAdjustment = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await StockAdjustment.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Stock Adjustment");
  }
};




exports.deleteStockAdjustment = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await StockAdjustment.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Stock Adjustment");
  }
};



exports.authoriseStockAdjustment = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await StockAdjustment.findByIdAndUpdate(
      id,
      { authorise: "true" },
      { new: true } 
    );
    if (!data) {
      return res.status(404).json({ success: false, message: "Stock adjustment not found" });
    }
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error("Error in authorising stock adjustment:", err);
    res.status(400).send("Failed to Authorise Stock Adjustment");
  }
};

