const excelToJson = require("convert-excel-to-json");
const Manufacturer = require("../models/PharmacyManufacturerDetailsModel");
const ProductCategory = require("../models/PharmacyProductCategoryModel");
const PharmacyProductGroup = require("../models/PharmacyProductGroupModel");
const PharmacySubGroup = require("../models/PharmacySubGroupModel");
const PharmacyMarktedBy = require("../models/PharmacyMarketedByModel");
const TaxCategory = require("../models/PharmacyTaxCategoryModel");
const PharmacyGeneric = require("../models/GenericModel");
const PharmacyTherCif = require("../models/TherapeuticCifModel");
const PharmacyStorageCond = require("../models/PharmacyProductStorageModel");
const PharmacyRoute = require("../models/PharmacyRouteDetailsModel");

exports.parseExcelData = (file) => {
  return new Promise((resolve, reject) => {
    try {
      const result = excelToJson({
        source: file.buffer, // Reading the file buffer
        header: { rows: 1 }, // First row is treated as header
        columnToKey: {
          A: "name",
          B: "code_alias",
          C: "manuf", // Manufacturer reference
          D: "category", // Category reference
          E: "group", // Group reference
          F: "sub_group", // Sub-group reference
          G: "marke_by", // Marketed by reference
          H: "purchasing_unit", // Purchasing unit reference
          I: "sale_uom", // Sale UOM reference
          J: "packing",
          K: "purchase_rate",
          L: "cost_price",
          M: "mrp",
          N: "sales_price_a",
          O: "sales_price_b",
          P: "sales_price_c",
          Q: "auto_markup",
          R: "min_gp",
          S: "selling_unit",
          T: "sales_disc",
          U: "tax_category", // Tax category reference
          V: "tax_percentage",
          W: "hsn_code",
          X: "box_qty",
          Y: "conversion",
          Z: "product_type",
          AA: "purchase", // Purchase field (part of product_config)
          AB: "sale", // Sale field (part of product_config)
          AC: "storage_temp", // Storage temperature field (part of product_config)
          AD: "serial", // Serial number field (part of product_config)
          AE: "batch", // Batch number field (part of product_config)
          AF: "manfdate", // Manufacturing date field (part of product_config)
          AG: "expdate", // Expiry date field (part of product_config)
          AH: "locksale", // Lock sale field (part of product_config)
          AI: "banned", // Banned field (part of product_config)
          AJ: "lockdiscount", // Lock discount field (part of product_config)
          AK: "maintainstock", // Maintain stock field (part of product_config)
          AL: "hideproduct", // Hide product field (part of product_config)
          AM: "refrigerated", // Refrigerated field (part of product_config)
          AN: "underdpc", // Under DPC field (part of product_config)
          AO: "undernlem", // Under NLEM field (part of product_config)
          AP: "barcode", // Barcode field (part of product_config)
          AQ: "highrisk", // High-risk field (part of product_config)
          AR: "rxrequired", // Prescription required field (part of product_config)
          AS: "scheduleh1", // Schedule H1 field (part of product_config)
          AT: "drug_sch", // Drug schedule field (part of product_config)
          AU: "min_stock", // Minimum stock field (part of product_config)
          AV: "max_stock", // Maximum stock field (part of product_config)
          AW: "reorder_qty", // Reorder quantity field (part of product_config)
          AX: "reorder_level", // Reorder level field (part of product_config)
          AY: "ti", // TI field (part of product_config)
          AZ: "hi", // HI field (part of product_config)
          BA: "safety_stock", // Safety stock field (part of product_config)
          BB: "lead_time", // Lead time field (part of product_config)
          BC: "replenishment_qty", // Replenishment quantity field (part of product_config)
          BD: "procurement_period", // Procurement period field (part of product_config)
          BE: "generic_1", // Generic 1 reference
          BF: "generic_2", // Generic 2 reference
          BG: "generic_3", // Generic 3 reference
          BH: "generic_4", // Generic 4 reference
          BI: "generic_5", // Generic 5 reference
          BJ: "generic_6", // Generic 6 reference
          BK: "ther_cif", // Therapeutic CIF reference
          BL: "storage_cond", // Storage condition reference
          BM: "route", // Route reference
          BN: "status", // Status field
        },
      });

      if (result.Sheet1 && result.Sheet1.length > 0) {
        resolve(result.Sheet1); // Resolving the parsed data
      } else {
        reject("No data found in the Excel file");
      }
    } catch (error) {
      reject(`Error parsing Excel file: ${error.message}`);
    }
  });
};

exports.findOrCreateProductReferences = async (
  manufName,
  categoryName,
  groupName,
  subGroupName,
  markeByName,
  taxCategoryName,
  generic1Name,
  generic2Name,
  generic3Name,
  generic4Name,
  generic5Name,
  generic6Name,
  therCifName,
  storageCondName,
  routeName
) => {
  try {
    // Ensure names are strings
    manufName = String(manufName);
    categoryName = String(categoryName);
    groupName = String(groupName);
    subGroupName = String(subGroupName);
    markeByName = String(markeByName);
    taxCategoryName = String(taxCategoryName);
    generic1Name = String(generic1Name);
    generic2Name = String(generic2Name);
    generic3Name = String(generic3Name);
    generic4Name = String(generic4Name);
    generic5Name = String(generic5Name);
    generic6Name = String(generic6Name);
    therCifName = String(therCifName);
    storageCondName = String(storageCondName);
    routeName = String(routeName);

    // Find or create manufacturer
    let foundManufacturer = await Manufacturer.findOneAndUpdate(
      { manufacturer_name: manufName },
      { $setOnInsert: { createdAt: new Date() } },
      { upsert: true, new: true, runValidators: true }
    );

    // Find or create category
    let foundCategory = await ProductCategory.findOneAndUpdate(
      { category_name: categoryName },
      { $setOnInsert: { createdAt: new Date() } },
      { upsert: true, new: true, runValidators: true }
    );

    // Find or create group
    let foundGroup = await PharmacyProductGroup.findOneAndUpdate(
      { group_name: groupName },
      { $setOnInsert: { createdAt: new Date() } },
      { upsert: true, new: true, runValidators: true }
    );

    // Find or create sub-group
    let foundSubGroup = await PharmacySubGroup.findOneAndUpdate(
      { sub_group: subGroupName },
      { $setOnInsert: { createdAt: new Date() } },
      { upsert: true, new: true, runValidators: true }
    );

    // Find or create market by
    let foundMarkeBy = await PharmacyMarktedBy.findOneAndUpdate(
      { company_name: markeByName },
      { $setOnInsert: { createdAt: new Date() } },
      { upsert: true, new: true, runValidators: true }
    );

    // Find or create tax category
    let foundTaxCategory = await TaxCategory.findOneAndUpdate(
      { tax_category_name: taxCategoryName },
      { $setOnInsert: { createdAt: new Date() } },
      { upsert: true, new: true, runValidators: true }
    );

    // Find or create generics
    let foundGeneric1 = generic1Name
      ? await PharmacyGeneric.findOneAndUpdate(
          { generic_name: generic1Name },
          { $setOnInsert: { createdAt: new Date() } },
          { upsert: true, new: true, runValidators: true }
        )
      : null;
    let foundGeneric2 = generic2Name
      ? await PharmacyGeneric.findOneAndUpdate(
          { generic_name: generic2Name },
          { $setOnInsert: { createdAt: new Date() } },
          { upsert: true, new: true, runValidators: true }
        )
      : null;
    let foundGeneric3 = generic3Name
      ? await PharmacyGeneric.findOneAndUpdate(
          { generic_name: generic3Name },
          { $setOnInsert: { createdAt: new Date() } },
          { upsert: true, new: true, runValidators: true }
        )
      : null;
    let foundGeneric4 = generic4Name
      ? await PharmacyGeneric.findOneAndUpdate(
          { generic_name: generic4Name },
          { $setOnInsert: { createdAt: new Date() } },
          { upsert: true, new: true, runValidators: true }
        )
      : null;
    let foundGeneric5 = generic5Name
      ? await PharmacyGeneric.findOneAndUpdate(
          { generic_name: generic5Name },
          { $setOnInsert: { createdAt: new Date() } },
          { upsert: true, new: true, runValidators: true }
        )
      : null;
    let foundGeneric6 = generic6Name
      ? await PharmacyGeneric.findOneAndUpdate(
          { generic_name: generic6Name },
          { $setOnInsert: { createdAt: new Date() } },
          { upsert: true, new: true, runValidators: true }
        )
      : null;

    // Find or create ther_cif
    let foundTherCif = therCifName
      ? await PharmacyTherCif.findOneAndUpdate(
          { therapeutic_name: therCifName },
          { $setOnInsert: { createdAt: new Date() } },
          { upsert: true, new: true, runValidators: true }
        )
      : null;

    // Find or create storage condition
    let foundStorageCond = storageCondName
      ? await PharmacyStorageCond.findOneAndUpdate(
          { storage_name: storageCondName },
          { $setOnInsert: { createdAt: new Date() } },
          { upsert: true, new: true, runValidators: true }
        )
      : null;

    // Find or create route
    let foundRoute = routeName
      ? await PharmacyRoute.findOneAndUpdate(
          { route_name: routeName },
          { $setOnInsert: { createdAt: new Date() } },
          { upsert: true, new: true, runValidators: true }
        )
      : null;

    return {
      foundManufacturer,
      foundCategory,
      foundGroup,
      foundSubGroup,
      foundMarkeBy,
      foundTaxCategory,
      foundGeneric1,
      foundGeneric2,
      foundGeneric3,
      foundGeneric4,
      foundGeneric5,
      foundGeneric6,
      foundTherCif,
      foundStorageCond,
      foundRoute,
    };
  } catch (error) {
    console.error("Error finding or creating references:", error);
    throw new Error("Error processing references");
  }
};
