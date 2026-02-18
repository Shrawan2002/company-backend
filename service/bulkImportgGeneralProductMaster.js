
const excelToJson = require('convert-excel-to-json'); // Library to convert Excel to JSON
const StoreProductMaster = require('../models/StoreProductMasterModel'); // Import the StoreProductMaster schema
const Manufacturer = require('../models/PharmacyManufacturerDetailsModel'); // Import Manufacturer model
const ProductCategory = require('../models/PharmacyProductCategoryModel'); // Import ProductCategory model
const PharmacyProductGroup = require('../models/PharmacySubGroupModel'); // Import PharmacyProductGroup model
const PharmacySubGroup = require('../models/PharmacySubGroupModel'); // Import PharmacySubGroup model
const PharmacyMarktedBy = require('../models/PharmacyMarketedByModel'); // Import PharmacyMarktedBy model
const TaxCategory = require('../models/PharmacyTaxCategoryModel'); // Import TaxCategory model
const PurchasingUnit = require('../models/PurchaseUomModel');



exports.parseExcelData = (file) => {
    return new Promise((resolve, reject) => {
      try {
        const result = excelToJson({
          source: file.buffer, // Reading the file buffer
          header: { rows: 1 }, // First row is treated as header
          columnToKey: {
            A: 'name',
            B: 'code_alias',
            C: 'manuf',             // Manufacturer reference
            D: 'category',          // Category reference
            E: 'group',             // Group reference
            F: 'sub_group',         // Sub-group reference
            G: 'marke_by',          // Marketed by reference
            H: 'purchasing_unit',   // Purchasing unit reference
            I: 'sale_uom',          // Sale UOM reference
            J: 'packing',
            K: 'tax_category',      // Tax category reference
            L: 'tax_percentage',
            M: 'hsn_code',
            N: 'box_qty',
            O: 'conversion',
            P: 'product_type',
            Q: 'minimum_qty',
            R: 'status',
          },
        });
  
        if (result.Sheet1 && result.Sheet1.length > 0) {
          resolve(result.Sheet1); // Resolving the parsed data
        } else {
          reject('No data found in the Excel file');
        }
      } catch (error) {
        reject(`Error parsing Excel file: ${error.message}`);
      }
    });
};


exports.findOrCreateProductReferences = async (
    manufName, categoryName, groupName, subGroupName, markeByName, taxCategoryName,
    purchasingUnitName, saleUomName
  ) => {
    try {
      // Ensure names are strings
      manufName = String(manufName);
      categoryName = String(categoryName);
      groupName = String(groupName);
      subGroupName = String(subGroupName);
      markeByName = String(markeByName);
      taxCategoryName = String(taxCategoryName);
      purchasingUnitName = String(purchasingUnitName);
      saleUomName = String(saleUomName);
  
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
  
      // Find or create purchasing unit and sale UOM
      let foundPurchasingUnit = await PurchasingUnit.findOneAndUpdate(
        { unit_name: purchasingUnitName },
        { $setOnInsert: { createdAt: new Date() } },
        { upsert: true, new: true, runValidators: true }
      );
  
      let foundSaleUom = await PurchasingUnit.findOneAndUpdate(
        { unit_name: saleUomName },
        { $setOnInsert: { createdAt: new Date() } },
        { upsert: true, new: true, runValidators: true }
      );
  
      return {
        foundManufacturer, foundCategory, foundGroup, foundSubGroup, foundMarkeBy,
        foundTaxCategory, foundPurchasingUnit, foundSaleUom
      };
    } catch (error) {
      console.error('Error finding or creating references:', error); 
      throw new Error('Error processing references');
    }
};
  
  