const WarehouseStockTransferRequest = require("../models/WarehouseStockTransferModel");
const os = require("os");

exports.createWarehouseStockTransferRequest = async (req, res) => {
  try {
    const { invoice_date, add_details = [], ...billDetails } = req.body;
    const deviceName = os.hostname();
    let indent_no;

    // Fetch the latest indent number
    const latestIndent = await WarehouseStockTransferRequest.findOne(
      {},
      "indent_no"
    ).sort({
      createdAt: -1,
    });

    // Check if latestIndent exists and has a valid indent_no
    if (latestIndent && latestIndent.indent_no) {
      // Parse the latest indent number and increment it
      const latestIndentNumber =
        parseInt(latestIndent.indent_no.split("-")[1], 10) || 0;
      indent_no = `INDT-${latestIndentNumber + 1}`;
    } else {
      indent_no = `INDT-1`; // If no previous indent found, start from INDT-1
    }

    // Create the Warehouse Stock Transfer Request
    const wareHouseStock = await WarehouseStockTransferRequest.create({
      ...billDetails,
      add_details,
      indent_no,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });

    // Send success response
    res.status(200).json({
      success: true,
      data: wareHouseStock,
      message: "Warehouse Stock Transfer Request Created Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Create Warehouse Stock Transfer Request");
  }
};

exports.getAllWarehouseStockTransferRequest = async (req, res) => {
  try {
    const { name, limit } = req.query;
    const condition = {};
    if (name) {
      const regex = { $regex: name, $options: "i" };
      condition["$or"] = [{ indent_no: regex }];
    }
    let query = WarehouseStockTransferRequest.find(condition)
      .populate("from_location")
      .populate("to_location")
      .populate({
        path: "add_details.product",
        select: "main.name",
      })
      .populate({
        path: "add_details.store_product",
        select: "name",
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

exports.cancelWarehouseStockTransferRequest = async (req, res) => {
  try {
    const { id } = req.params;
    await WarehouseStockTransferRequest.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Warehouse Stock Transfer Request");
  }
};

exports.deleteWarehouseStockTransfer = async (req, res) => {
  try {
    const { id } = req.params;
    await WarehouseStockTransferRequest.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Warehouse Stock Transfer Request ");
  }
};

exports.updateWarehouseStockTransfer = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const warehouseStock =
      await WarehouseStockTransferRequest.findByIdAndUpdate(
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
      data: { warehouseStock, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Warehouse Stock Transfer Request");
  }
};


exports.AuthoriseWarehouseStockTransferRequest = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(id,"HELLO ID HERE")
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } = req.body;
    const warehouseStock = await WarehouseStockTransferRequest.findByIdAndUpdate(
      id,
      {
        ...updateData,
        authorise: true, 
        status: "active",
        updatedAt: new Date(),
        updatedByDevice,
      },
      { new: true }
    );
    res.status(200).json({
      success: true,
      data: { warehouseStock, status: "active" },
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to update Warehouse Stock Transfer Request");
  }
};


exports.WarehouseStockTransferdropdown = async (req, res) => {
  try {
    const { limit, name, time } = req.query;
    const filter = {authorise:'true'};
    if (name) {
      filter["product_type"] = { $regex: name, $options: "i" };
    }
    const today = new Date();
    const startOfDay = today.setHours(0, 0, 0, 0);
    const endOfDay = today.setHours(23, 59, 59, 999);
    if (time === "pending") {
      filter["date"] = { $lt: startOfDay };
    } else if (time === "today") {
      filter["date"] = { $gte: startOfDay, $lt: endOfDay };
    } else if (time === "partial") {
    } else if (time) {
      const inputDate = new Date(time);
      if (inputDate.toDateString() === today.toDateString()) {
        filter["date"] = { $gte: startOfDay, $lt: endOfDay };
      } else {
        filter["date"] = inputDate;
      }
    }

    const parsedLimit = limit ? parseInt(limit) : null;
    let query = WarehouseStockTransferRequest.find(filter)
      .populate("to_location")
      .populate("from_location")
      .populate({
        path: "add_details.product",
        select: "main.name",
      })
      .populate({
        path: "add_details.store_product",
        select: "name",
      })
      .lean();
    if (parsedLimit) {
      query = query.limit(parsedLimit);
    }
    const data = await query.exec();
    const filteredData = data.filter(doc => {
      if (time === "pending" || time === "today") {
        const allRequest = doc.add_details.every(detail => detail.status === "request");
        if (!allRequest) return false;  
      } else if (time === "partial") {
        const hasRequest = doc.add_details.some(detail => detail.status === "request");
        const allVoucher = doc.add_details.every(detail => detail.status === "voucher");
        const allRequest = doc.add_details.every(detail => detail.status === "request");
        if (allRequest) return false; 
        if (allVoucher) return false; 
        if (hasRequest) {
          doc.add_details = doc.add_details.filter(detail => detail.status === "request" );
        } else {
          return false; 
        }
      }
      return true; 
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



exports.WarehouseStockTransferdropdownUnauthorise = async (req, res) => {
  try {
    const { limit, name, time } = req.query;
    const filter = { authorise: false }; 

    if (name) {
      filter["product_type"] = { $regex: name, $options: "i" };
    }

    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    if (time === "pending") {
      filter["date"] = { $lt: startOfDay };
    } else if (time === "today") {
      filter["date"] = { $gte: startOfDay, $lt: endOfDay };
    } else if (time === "partial") {
      // No date filter here, handled after fetch
    } else if (time) {
      const inputDate = new Date(time);
      if (inputDate.toDateString() === new Date().toDateString()) {
        filter["date"] = { $gte: startOfDay, $lt: endOfDay };
      } else {
        filter["date"] = inputDate;
      }
    }

    const parsedLimit = limit ? parseInt(limit) : null;

    let query = WarehouseStockTransferRequest.find(filter)
      .populate("to_location")
      .populate("from_location")
      .populate({
        path: "add_details.product",
        select: "main.name",
      })
      .populate({
        path: "add_details.store_product",
        select: "name",
      })
      .lean();

    if (parsedLimit) {
      query = query.limit(parsedLimit);
    }

    let data = await query.exec();

    // Post-query filtering for partial requests
    const filteredData = data.filter(doc => {
      if (time === "pending" || time === "today") {
        const allRequest = doc.add_details.every(detail => detail.status === "request");
        if (!allRequest) return false;
      } else if (time === "partial") {
        const hasRequest = doc.add_details.some(detail => detail.status === "request");
        const allVoucher = doc.add_details.every(detail => detail.status === "voucher");
        const allRequest = doc.add_details.every(detail => detail.status === "request");

        if (allRequest || allVoucher) return false;

        if (hasRequest) {
          doc.add_details = doc.add_details.filter(detail => detail.status === "request");
        } else {
          return false;
        }
      }
      return true;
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


exports.getRequestedWarehouseStockTransferRequest = async (req, res) => {
  try {
    const { name, limit } = req.query;
    const condition = {};
    if (name) {
      const regex = { $regex: name, $options: "i" };
      condition["$or"] = [{ indent_no: regex }];
    }
    let query = WarehouseStockTransferRequest.find(condition)
      .populate("from_location")
      .populate("to_location")
      .populate({
        path: "add_details.product",
        select: "main.name",
      })
      .populate({
        path: "add_details.store_product",
        select: "name",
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
