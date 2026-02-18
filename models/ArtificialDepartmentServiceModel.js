const mongoose = require("mongoose");

const ArtificialDepartmentServiceModelSchema = new mongoose.Schema({
  department_list_name: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department",
  },
  inputValues: [
    {
      service: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ServiceMaster",
      },
      Description: {
        type: String,
      },
      "Def Disc": {
        type: Number,
      },
      Dis_App: {
        type: String,
        enum: ["Yes", "No"],
        default: "Yes",
      },
      "Ipd Charge": {
        type: Number,
      },
      "NABH Ipd Char": {
        type: Number,
      },
      "NABH Opd Char": {
        type: Number,
      },
      "OPD Charge": {
        type: Number,
      },
      Editable: {
        type: String,
      },
      Status: {
        type: String,
        enum: ["Active", "InActive", "Deleted", "Cancelled"],
        default: "Active",
      },
    },
  ],
});

module.exports = mongoose.model("artificialdepartmentservicemodels", ArtificialDepartmentServiceModelSchema);
