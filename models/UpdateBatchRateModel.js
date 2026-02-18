const mongoose = require("mongoose");

const UpdateBatchRateSchema = new mongoose.Schema({
  grn_no: {
    type: String,
    require: true,
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "PharmacyProductMaster",
  },
  product_name: String,
  batch_no: String,
  new_batch_no: String,
  exp_date: Date,
  new_exp_date: Date,
  rate: Number,
  new_rate: Number,
  sale_rate: Number,
  new_sale_rate: Number,
  conversion: Number,
  new_conversion: Number,
  remarks: String,
  createdBy: String,
  updatedBy: String,
  organisation: String,
  CreatedByDevice: String,
  updatedByDevice: String,
  updatedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("updatebatchrates", UpdateBatchRateSchema);
