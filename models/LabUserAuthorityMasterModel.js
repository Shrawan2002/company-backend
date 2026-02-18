const mongoose = require("mongoose");

const LabUserAuthorityMaster = new mongoose.Schema({
 signoff:{
  type:String,
 },
  amend:{
 type:String
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "user",
  },
  selectedDoctors: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LislabAuthorityDoctorMaster",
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

module.exports = mongoose.model("LabUserAuthorityMasters",LabUserAuthorityMaster);
