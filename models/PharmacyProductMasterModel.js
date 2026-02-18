const mongoose = require("mongoose");

const productmasterSchema = mongoose.Schema({
  main: {
    name: {
      type: String,
      unique: true,
    },
    code_alias: String,
    manuf: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "manufacturer",
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "productcategory",
    },
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "pharmacyproductgroup",
    },
    sub_group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "pharmacysubgroup",
    },
    marke_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "pharmacyMarktedBy",
    },
    purchasing_unit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "purchaseuom",
    },
    sale_uom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "purchaseuom",
    },
    packing: {
      type: String,
    },
    purchase_rate: Number,
    cost_price: Number,
    mrp: Number,
    sales_price_a: Number,
    sales_price_b: Number,
    sales_price_c: Number,
    auto_markup: Number,
    min_gp: Number,
    selling_unit: Number,
    sales_disc: Number,
    tax_category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Taxcategory",
    },
    tax_percentage: Number,
    hsn_code: String,
    box_qty: Number,
    conversion: Number,
    product_type: String,
  },
  product_config: {
    purchase: String,
    sale: String,
    storage_temp: Number,
    serial: String,
    batch: String,
    manfdate: String,
    expdate: String,
    locksale: String,
    banned: String,
    lockdiscount: String,
    maintainstock: String,
    hideproduct: String,
    refrigerated: String,
    underdpc: String,
    undernlem: String,
    barcode: String,
    highrisk: String,
    rxrequired: String,
    scheduleh1: String,
    drug_sch: String,
    min_stock: Number,
    max_stock: Number,
    reorder_qty: Number,
    reorder_level: Number,
    ti: Number,
    hi: Number,
    safety_stock: Number,
    lead_time: Number,
    replenishment_qty: Number,
    procurement_period: Number,
    generic_1: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "pharmacygeneric",
    },
    generic_2: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "pharmacygeneric",
    },
    generic_3: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "pharmacygeneric",
    },
    generic_4: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "pharmacygeneric",
    },
    generic_5: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "pharmacygeneric",
    },
    generic_6: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "pharmacygeneric",
    },
    ther_cif: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "therapeuticcif",
    },
    storage_cond: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "pharmacyproductstorage",
    },
    route: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "routeDetails",
    },
  },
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

module.exports = mongoose.model("PharmacyProductMaster", productmasterSchema);
