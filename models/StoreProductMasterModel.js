const mongoose = require("mongoose");

const storeProductMasterSchema = mongoose.Schema({
  name: {
    type: String,
    unique: true,
  },
  code_alias: String,
  manuf: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "storemanufacturers",
  },
  category: {
    type: String,
  },
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "storeproductgroups",
  },
  sub_group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "storesubgroups",
  },
  marke_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "storeMarktedBy",
  },
  purchasing_unit: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "storepurchaseuom",
  },
  sale_uom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "storepurchaseuom",
  },
  packing: {
    type: String,
  },
  tax_category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "storetaxcategories",
  },
  is_serviceable:{
   type:Boolean,
   default: false
  },
  warranty:{
   type:Boolean,
   default:false
  },
  tax_percentage: Number,
  hsn_code: String,
  box_qty: Number,
  conversion: Number,
  product_type: String,
  minimum_qty: String,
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

module.exports = mongoose.model("storeproductmaster", storeProductMasterSchema);
