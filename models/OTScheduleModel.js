const mongoose = require("mongoose");

const surgerySchema = new mongoose.Schema(
  {
    region: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "region"
      },
    surgery: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceMaster"
    },
    sch_time: String,
    end_time: String,
    duration: String,
    surgery_type: String,
  },
  { _id: false }
);

const resourcesSchema = new mongoose.Schema(
    {
      doctor: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Doctor"
        },
        equipment :{
          type: mongoose.Schema.Types.ObjectId,
          ref: "equimentmaster"
        },
      type: String
    },
    { _id: false }
  );

const otScheduleSchema = new mongoose.Schema({
  uhid: String,
  ipd_no : String,
  date: Date,
  schedule_no: Number,
  booking_mode:String,
  time: String,
  remarks:String,
  doctor:{
  type: mongoose.Schema.Types.ObjectId,
          ref: "Doctor"
  },
  optheatre :{
  type: mongoose.Schema.Types.ObjectId,
          ref: "operationtheatre"
  },
  surgery_items: [surgerySchema],
  resource_detail: [resourcesSchema],
  status: {
    type: String,
    enum: ["active", "inactive", "deleted"],
    required: true,
    default: "active",
  },
  createdBy : String,
  updatedBy: String,
  organisation : String,
  CreatedByDevice : String,
  updatedByDevice : String,
  ot_schedule :{
    type: String,
    enum: ["Schedule", "Cancel","Done"],
    default : "Schedule",
  },
  updatedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("otschedule", otScheduleSchema);
