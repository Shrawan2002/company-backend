const mongoose = require("mongoose");

const userWiseWareHouseMapping = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "user",
  },
  selectedWarehouse: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "pharmacywarehouse",
      required: true,
    }
  ],
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive", "default", "deleted"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("userwisewarehousemappings",userWiseWareHouseMapping);
