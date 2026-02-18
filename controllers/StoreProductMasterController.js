const StoreProductMaster = require("../models/StoreProductMasterModel");


const {
  parseExcelData,
  findOrCreateProductReferences,
} = require("../service/bulkImportgGeneralProductMaster");
exports.createStoreProductmaster = async (req, res) => {
  try {
    const {
      name,
      code_alias,
      manuf,
      category,
      group,
      sub_group,
      marke_by,
      purchasing_unit,
      sale_uom,
      packing,
      purchase_rate,
      cost_price,
      mrp,
      auto_markup,
      min_gp,
      selling_unit,
      sales_disc,
      tax_category,
      tax_percentage,
      hsn_code,
      box_qty,
      conversion,
      product_type,
    } = req.body;

    // Check if a product with the same name already exists
    const existingProduct = await StoreProductMaster.findOne({
      name: name,
    });
    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: "Product name already exists!",
      });
    }

    const productmaster = await StoreProductMaster.create({
      name,
      code_alias,
      manuf: manuf || null,
      category: category || null,
      group: group || null,
      sub_group: sub_group || null,
      marke_by: marke_by || null,
      purchasing_unit: purchasing_unit || null,
      sale_uom: sale_uom || null,
      packing,
      purchase_rate,
      cost_price,
      mrp,
      auto_markup,
      min_gp,
      selling_unit,
      sales_disc,
      tax_category: tax_category || null,
      tax_percentage,
      hsn_code,
      box_qty,
      conversion,
      product_type,
      status: "active",
      createdAt: new Date(),
    });

    res.status(200).json({
      success: true,
      data: productmaster,
    });
  } catch (err) {
    if (err.code === 11000 && err.keyPattern && err.keyPattern["name"]) {
      return res
        .status(400)
        .json({ success: false, message: "Product name already exists!" });
    } else {
      console.error("Error creating product:", err);
      res.status(400).json({
        success: false,
        message: "Failed to create Product Master",
        error: err.message,
      });
    }
  }
};

exports.getAllStoreProductMaster = async (req, res) => {
  try {
    const { limit, name } = req.query;
    const filter = {};
    if (name) {
      filter["name"] = { $regex: name, $options: "i" };
    }
    
    const parsedLimit = limit ? parseInt(limit) : null;
    
    let query = StoreProductMaster.find(filter);
    
    if (parsedLimit) {
      query = query.limit(parsedLimit); // Apply limit before populate
    }
    
     query = query
      .populate("manuf")
      .populate("category")
      .populate("group")
      .populate("purchasing_unit");
      const data = await query; // Execute query and fetch data
    res.status(200).json({
      success: true,
      data: data,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error fetching Product Master",
      error: error.message,
    });
  }
};

exports.updateStoreProductMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await StoreProductMaster.findByIdAndUpdate(id, {
      ...req.body,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), ...req.body, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Product Master");
  }
};
exports.cancelStoreProductMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await StoreProductMaster.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Product Master");
  }
};

exports.deleteStoreProductMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await StoreProductMaster.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Product Master");
  }
};

exports.getStoreProductMasterDropdown = async (req, res) => {
  try {
    const { limit, name } = req.query;
    const filter = {};
    if (name) {
      filter["name"] = { $regex: name, $options: "i" };
    }
    
    const parsedLimit = limit ? parseInt(limit) : null;
    
    let query = StoreProductMaster.find(filter);
    
    if (parsedLimit) {
      query = query.limit(parsedLimit); // Apply limit before populate
    }
    
    query = query
      .populate("manuf")
      .populate("category")
      .populate("group")
      .populate("purchasing_unit")
      .populate("tax_category");

    const data = await query; // Execute query and fetch data
    
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.bulkImportProducts = async (req, res) => {
  try {
    const file = req.file; // Get the uploaded file
    if (!file) {
      return res.status(400).json({ message: "Please upload a file!" });
    }

    // Parse the Excel file to get the rows
    const products = await parseExcelData(file);

    // Loop through each row and find or create necessary references
    for (const product of products) {
      const {
        name,
        code_alias,
        manuf,
        category,
        group,
        sub_group,
        marke_by,
        purchasing_unit,
        sale_uom,
        packing,
        tax_category,
        tax_percentage,
        hsn_code,
        box_qty,
        conversion,
        product_type,
        minimum_qty,
        status,
      } = product;

      // Find or create references
      const {
        foundManufacturer,
        foundCategory,
        foundGroup,
        foundSubGroup,
        foundMarkeBy,
        foundTaxCategory,
        foundPurchasingUnit,
        foundSaleUom,
      } = await findOrCreateProductReferences(
        manuf,
        category,
        group,
        sub_group,
        marke_by,
        tax_category,
        purchasing_unit,
        sale_uom
      );

      // Create a new product record
      const newProduct = new StoreProductMaster({
        name,
        code_alias,
        manuf: foundManufacturer._id,
        category: foundCategory._id,
        group: foundGroup._id,
        sub_group: foundSubGroup._id,
        marke_by: foundMarkeBy._id,
        purchasing_unit: foundPurchasingUnit._id,
        sale_uom: foundSaleUom._id,
        packing,
        tax_category: foundTaxCategory._id,
        tax_percentage,
        hsn_code,
        box_qty,
        conversion,
        product_type,
        minimum_qty,
        status,
        createdAt: new Date(),
      });

      // Save the product record to the database
      await newProduct.save();
    }

    res.status(200).json({ message: "Bulk product data imported successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to import product data", error });
  }
};
