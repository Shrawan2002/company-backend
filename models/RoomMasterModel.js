const mongoose = require("mongoose");

const bedSchema = new mongoose.Schema(
  {
    bed_no: {
      type: String,
      required: true,
    },
    occupy_status: {
      type: String,
       enum: ["F","C","B","R"],
    },
    cradle_charge: {
      type: String,
      enum: ["Yes", "No"],
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
    },
  },
  { _id: false }
);

const roomMasterSchema = new mongoose.Schema({
  nurse_station: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "nursingStationMaster",
    required: true,
  },
  departmentunithead: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "DepartmentUnitHead",
  },
  ward: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "wardMaster",
    required: true,
  },
  cradle_charge: Number,
  location: {
    type: String,
    required: true,
  },
  room_no: {
    type: String,
    required: true,
  },
  calculation_type: String,
  department_unit: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "departmentUnitMaster",
  },
  floor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "floorMaster",
    required: true,
  },
  charge: {
    type: Number,
    required: true,
  },
  price_category: String,
  beds: [bedSchema],
  status: {
    type: String,
    enum: ["active", "inactive", "deleted"],
    required: true,
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("roomMaster", roomMasterSchema);
