const StoreConsignmentReceipt = require("../models/StoreConsignmentReceiptModel");
const stockMaster = require("../models/StockMasterModel");
const os = require("os");

exports.createStoreConsignmentReceipt = async (req, res) => {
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
    let cnt;
    const latestConsignment = await StoreConsignmentReceipt.findOne(
      {},
      "cnt"
    ).sort({
      createdAt: -1,
    });

    if (latestConsignment && latestConsignment.cnt) {
      const latestCntNumber =
        parseInt(latestConsignment.cnt.split("-")[1], 10) || 0;
      cnt = `CNT-${latestCntNumber + 1}`;
    } else {
      cnt = `CNT-1`;
    }
    const consignmentReceipt = await StoreConsignmentReceipt.create({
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
      message: "Consignment Receipt Created Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Create Consignment Receipt");
  }
};

exports.getAllStoreConsignmentReceipt = async (req, res) => {
  try {
    const data = await StoreConsignmentReceipt.find({}, "-__v")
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

exports.cancelStoreConsignmentReceipt = async (req, res) => {
  try {
    const { id } = req.params;
    await StoreConsignmentReceipt.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Consignment Receipt");
  }
};

exports.deleteStoreConsignmentReceipt = async (req, res) => {
  try {
    const { id } = req.params;
    await StoreConsignmentReceipt.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Consignment Receipt");
  }
};

exports.updateStoreConsignmentReceipt = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const consignment = await StoreConsignmentReceipt.findByIdAndUpdate(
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
      data: { consignment, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Consignment Receipt");
  }
};

exports.StoreConsignmentdropdown = async (req, res) => {
  try {
    const data = await StoreConsignmentReceipt.find(
      { status: { $ne: "inactive" } },
      "add_details supplier cnt createdAt _id location"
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

exports.StoreConsignmentUnAuthorisedropdown = async (req, res) => {
  try {
    const data = await StoreConsignmentReceipt.find(
      {status: {$ne: "inactive"},in_stock_master : false},
      "add_details supplier cnt createdAt _id location"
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

exports.getStoreConsignmentAddDetails = async (req, res) => {
  try {
    const consignmentData = await StoreConsignmentReceipt.find(
      { status: { $ne: "inactive" } },
      "add_details supplier cnt createdAt _id location"
    )
      .populate("location")
      .populate({
        path: "add_details.product",
        select: "main.name",
      })
      .populate("supplier")
      .lean();
    const stockMasterData = await stockMaster
      .find({}, "productDetails.batch_no")
      .lean();
    const stockBatchNos = stockMasterData.flatMap((item) =>
      item.productDetails.map((detail) => detail.batch_no)
    );
    const simplifiedData = consignmentData.reduce(
      (acc, { add_details, cnt, supplier, location, createdAt, _id }) => {
        const filteredDetails = add_details.filter(
          (detail) => !stockBatchNos.includes(detail.batch_no)
        );
        const flattenedDetails = filteredDetails.map((detail) => ({
          supplier,
          location,
          _id,
          cnt,
          createdAt,
          ...detail,
        }));

        return acc.concat(flattenedDetails);
      },
      []
    );

    res.status(200).json({
      success: true,
      data: simplifiedData,
    });
  } catch (err) {
    console.error("Error fetching add_details:", err);
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};
