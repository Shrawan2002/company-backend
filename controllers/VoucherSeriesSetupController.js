const VoucherSeriesSetup = require("../models/VoucherSeriesSetupModel");
const os = require("os");

exports.createVoucherSeriesSetup = async (req, res) => {
  try {
    const { add_details = [] } = req.body;
    const deviceName = os.hostname();
    const voucherSeriesSetup = await VoucherSeriesSetup.create({
      ...req.body,
      add_details,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    res.status(200).json({
      success: true,
      data: voucherSeriesSetup,
      message: "Voucher Series Setup Created Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Create Voucher Series Setup");
  }
};

exports.getAllVoucherSeriesSetup = async (req, res) => {
  try {
    const data = await VoucherSeriesSetup.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelVoucherSeriesSetup = async (req, res) => {
  try {
    const { id } = req.params;
    await VoucherSeriesSetup.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Voucher Series Setup");
  }
};

exports.deleteVoucherSeriesSetup = async (req, res) => {
  try {
    const { id } = req.params;
    await VoucherSeriesSetup.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Voucher Series Setup");
  }
};

exports.updateVocuherSeriesSetup = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const consignment = await VoucherSeriesSetup.findByIdAndUpdate(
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
    res.status(400).send("Failed to updated Voucher Series Setup");
  }
};

exports.VoucherSeriesSetupdropdown = async (req, res) => {
  try {
    const data = await VoucherSeriesSetup.find();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
