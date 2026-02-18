const mongoose = require("mongoose");

const consultantVisitingSchema = new mongoose.Schema({
 doc_no: {
    type: String,
  },
  date:Date,
  time:String,
  ipd_no:String,
  uhid:String,
  visit_type:{
     type: mongoose.Schema.Types.ObjectId,
      ref: "visitTypeMasters",
  },
   doctor_shift:{
   type:String
  },
  doctor:{
     type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
  },
  department: {
     type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
  },
  no_of_visit:Number,
  charge_per_visit: Number,
  total_amount:Number,
  remarks:String,
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive", "deleted"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("consultantvisitings", consultantVisitingSchema);
