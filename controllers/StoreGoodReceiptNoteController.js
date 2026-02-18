const StoreGoodReceiptNote = require("../models/StoreGoodReceiptNoteModel");
const os = require("os");

exports.createGoodReceiptNote = async (req, res) => {
  try {
    const { invoice_date, add_details = [], ...billDetails } = req.body;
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

    // Get the latest cnt from the database
    let cnt;
    const latestConsignment = await StoreGoodReceiptNote.findOne(
      {},
      "cnt"
    ).sort({
      createdAt: -1,
    });

    if (latestConsignment && latestConsignment.cnt) {
      const latestCntNumber =
        parseInt(latestConsignment.cnt.split("-")[1], 10) || 0;
      cnt = `GRN-${latestCntNumber + 1}`;
    } else {
      cnt = `GRN-1`;
    }

    const consignmentReceipt = await StoreGoodReceiptNote.create({
      ...billDetails,
      add_details: updatedAddDetails,
      cnt,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    res.status(200).json({
      success: true,
      data: consignmentReceipt,
      message: "Good Receipt Note Created Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to  Create Good Receipt Note Created ");
  }
};

exports.getAllGoodReceiptNote = async (req, res) => {
  try {
    const data = await StoreGoodReceiptNote.find({}, "-__v")
      .populate("location")
      .populate("supplier")
      .populate({
        path: "add_details.product",
        select: "name", // You can add more fields to select from the product if needed
        model: "storeproductmaster", // Specify the model for the product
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

exports.cancelGoodReceiptNote = async (req, res) => {
  try {
    const { id } = req.params;
    await StoreGoodReceiptNote.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Good Receipt Note");
  }
};

exports.deleteGoodReceiptNote = async (req, res) => {
  try {
    const { id } = req.params;
    await StoreGoodReceiptNote.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Good Receipt Note");
  }
};

exports.updateGoodReceiptNote = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const grn = await StoreGoodReceiptNote.findByIdAndUpdate(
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
      data: { grn, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Good Receipt Note");
  }
};

exports.Grndropdown = async (req, res) => {
  try {
    const data = await StoreGoodReceiptNote.find(
      { status: { $ne: "inactive" } },
      "add_details supplier cnt createdAt _id location invoice_no"
    )
      .populate("location")
      .populate({
        path: "add_details.product",
        select: "name",
        model: "storeproductmaster",
      })
      .populate("supplier")
      .lean();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.GrndropdownUnauthorise = async (req, res) => {
  try {
    const data = await StoreGoodReceiptNote.find(
      {
        status: { $ne: "inactive" }, // Exclude 'inactive' status
        in_stock_master: false        // Check for 'in_stock_master' being false
      },
      "add_details supplier cnt createdAt _id location invoice_no"
    )
      .populate("location")
      .populate({
        path: "add_details.product",
        select: "name",
        model: "storeproductmaster",
      })
      .populate("supplier")
      .lean();

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
