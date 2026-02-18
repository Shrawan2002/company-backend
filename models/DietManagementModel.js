const mongoose = require("mongoose");

const dietManagementModelSchema = new mongoose.Schema({
    ipd_no: String,
    uhid:String,
    diet_type: {
        type: String,
    },
    diet_detail: {
        type: String,
    },
    date: Date,
    time : String,
    qty: Number,
    status: {
        type: String,
        required: true,
        enum: ["active", "default", "inactive", "deleted"],
        default: "active",
    },
    createdBy : String,
    updatedBy: String,
    organisation : String,
    CreatedByDevice : String,
    updatedByDevice : String,
    updatedAt: {
      type: Date,
    },
    createdAt: {
      type: Date,
      required: true,
    },
});

module.exports = mongoose.model("dietmanagements", dietManagementModelSchema);
