const UpdateBatchRate = require("../models/UpdateBatchRateModel");
const GoodReceiptNote = require("../models/GoodReceiptNoteModel");
const StockMaster = require("../models/StockMasterModel");
const mongoose = require("mongoose");
const os = require("os");

exports.createUpdateBatchRate = async (req, res) => {
  try {
    const deviceName = os.hostname();
    const payload = {
      ...req.body,
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    };

    const updateBatch = await UpdateBatchRate.create(payload)
    const grn = await GoodReceiptNote.findOne({ cnt: payload.grn_no });
    if (!grn) {
      return res.status(404).json({
        success: false,
        message: `GRN with cnt '${payload.grn_no}' not found.`,
      });
    }
    let detailUpdated = false;
    for (let i = 0; i < grn.add_details.length; i++) {
      const item = grn.add_details[i];
      const isMatch =
        item.product.toString() === payload.product.toString() &&
        item.batch_no === payload.batch_no &&
        new Date(item.exp_date).toISOString() === new Date(payload.exp_date).toISOString();

      if (isMatch) {
        grn.add_details[i].batch_no = payload.new_batch_no;
        grn.add_details[i].rate = payload.new_rate;
        detailUpdated = true;
        break;
      }
    }

    if (!detailUpdated) {
      return res.status(404).json({
        success: false,
        message: `Matching product entry not found in GRN '${payload.grn_no}'.`,
      });
    }

    await grn.save();

    res.status(200).json({
      success: true,
      data: updateBatch,
      message: "Batch & Rate Updated Successfully and GRN modified.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Failed to Update Batch & Rate",
      error: err.message,
    });
  }
};


