const ProductMaster = require("../models/PharmacyProductMasterModel");
const {
  parseExcelData,
  findOrCreateProductReferences,
} = require("../service/builkImportParPharmacyProductMaster");

exports.createProductmaster = async (req, res) => {
  try {
    const {
      main: {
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
        sales_price_a,
        sales_price_b,
        sales_price_c,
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
      } = {},
      product_config: {
        purchase,
        sale,
        storage_temp,
        serial,
        batch,
        manfdate,
        expdate,
        locksale,
        banned,
        lockdiscount,
        maintainstock,
        hideproduct,
        refrigerated,
        underdpc,
        undernlem,
        barcode,
        highrisk,
        rxrequired,
        scheduleh1,
        drug_sch,
        min_stock,
        max_stock,
        reorder_qty,
        reorder_level,
        ti,
        hi,
        safety_stock,
        lead_time,
        replenishment_qty,
        procurement_period,
        generic_1,
        generic_2,
        generic_3,
        generic_4,
        generic_5,
        generic_6,
        ther_cif,
        storage_cond,
        route,
      } = {},
    } = req.body;

    // Check if a product with the same name already exists
    const existingProduct = await ProductMaster.findOne({ "main.name": name });
    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: "Product name already exists!",
      });
    }

    // Create a new product with the provided details
    const productmaster = await ProductMaster.create({
      main: {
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
        sales_price_a,
        sales_price_b,
        sales_price_c,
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
      },
      product_config: {
        purchase,
        sale,
        storage_temp,
        serial,
        batch,
        manfdate,
        expdate,
        locksale,
        banned,
        lockdiscount,
        maintainstock,
        hideproduct,
        refrigerated,
        underdpc,
        undernlem,
        barcode,
        highrisk,
        rxrequired,
        scheduleh1,
        drug_sch,
        min_stock,
        max_stock,
        reorder_qty,
        reorder_level,
        ti,
        hi,
        safety_stock,
        lead_time,
        replenishment_qty,
        procurement_period,
        generic_1: generic_1 || null,
        generic_2: generic_2 || null,
        generic_3: generic_3 || null,
        generic_4: generic_4 || null,
        generic_5: generic_5 || null,
        generic_6: generic_6 || null,
        ther_cif: ther_cif || null,
        storage_cond: storage_cond || null,
        route: route || null,
      },
      status: "active",
      createdAt: new Date(),
    });

    res.status(200).json({
      success: true,
      data: productmaster,
    });
  } catch (err) {
    if (err.code === 11000 && err.keyPattern && err.keyPattern["main.name"]) {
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

exports.getAllProductMaster = async (req, res) => {
  try {
    const { name } = req.query;
    const condition = {};
    if (name) {
      condition["main.name"] = { $regex: name, $options: "i" };
    }
    let query = ProductMaster.find(condition)
      .populate("main.manuf")
      .populate("main.category")
      .populate("main.group")
      .populate("main.purchasing_unit");

    if (!name) {
      query = query.limit(10);
    }
    const data = await query;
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

exports.updateProductMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await ProductMaster.findByIdAndUpdate(id, {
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
exports.cancelProductMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await ProductMaster.findByIdAndUpdate(id, {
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

exports.deleteProductMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await ProductMaster.findByIdAndUpdate(id, {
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

exports.getProductMasterDropdown = async (req, res) => {
  const { limit, name } = req.query;
  console.log(name);
  try {
    const filter = {};
    if (name) {
      filter["main.name"] = { $regex: name, $options: "i" };
    }
    const parsedLimit = limit ? parseInt(limit) : null;
    let query = ProductMaster.find(filter)
      .populate("main.manuf")
      .populate("main.category")
      .populate("main.group")
      .populate("main.purchasing_unit")
      .populate("main.tax_category")
      .populate('product_config.generic_1')
    if (parsedLimit) {
      query = query.limit(parsedLimit);
    }
    const data = await query;
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getProductMasterDetailedDropdown = async (req, res) => {
  const { limit, name } = req.query;

  try {
    const parsedLimit = limit ? parseInt(limit) : null;

    let aggregationPipeline = [
      // Lookup Manufacturer
      {
        $lookup: {
          from: "manufacturers",
          localField: "main.manuf",
          foreignField: "_id",
          as: "manufDetails",
        },
      },
      {
        $unwind: {
          path: "$manufDetails",
          preserveNullAndEmptyArrays: true,
        },
      },

      // Lookup Product Category
      {
        $lookup: {
          from: "productcategories",
          localField: "main.category",
          foreignField: "_id",
          as: "categoryDetails",
        },
      },
      {
        $unwind: {
          path: "$categoryDetails",
          preserveNullAndEmptyArrays: true,
        },
      },

      // Lookup Product Group
      {
        $lookup: {
          from: "pharmacyproductgroups",
          localField: "main.group",
          foreignField: "_id",
          as: "groupDetails",
        },
      },
      {
        $unwind: {
          path: "$groupDetails",
          preserveNullAndEmptyArrays: true,
        },
      },

      // Lookup Purchasing Unit
      {
        $lookup: {
          from: "purchaseuoms",
          localField: "main.purchasing_unit",
          foreignField: "_id",
          as: "purchasingUnitDetails",
        },
      },
      {
        $unwind: {
          path: "$purchasingUnitDetails",
          preserveNullAndEmptyArrays: true,
        },
      },

      // Lookup Tax Category
      {
        $lookup: {
          from: "taxcategories",
          localField: "main.tax_category",
          foreignField: "_id",
          as: "taxCategoryDetails",
        },
      },
      {
        $unwind: {
          path: "$taxCategoryDetails",
          preserveNullAndEmptyArrays: true,
        },
      },

      // Lookup Generic
      {
        $lookup: {
          from: "pharmacygenerics",
          localField: "product_config.generic_1",
          foreignField: "_id",
          as: "genericDetails",
        },
      },
      {
        $unwind: {
          path: "$genericDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
    ];

    // Filter by name
    if (name) {
      aggregationPipeline.push({
        $match: {
          $or: [
            { "main.name": { $regex: name, $options: "i" } },
            { "genericDetails.generic_name": { $regex: name, $options: "i" } },
          ],
        },
      });
    }

    // Apply limit if provided
    if (parsedLimit) {
      aggregationPipeline.push({ $limit: parsedLimit });
    }

    // Execute the aggregation
    const data = await ProductMaster.aggregate(aggregationPipeline);

    // Respond with the result
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error(err);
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

    function cleanName(name) {
      return name
        .trim()
        .replace(/([^\w\s\(\)\[\]\{\}])/g, " $1 ")
        .replace(/(\s*[^\w\s\(\)\[\]\{\}]\s*)+/g, " $1 ")
        .replace(/\s+/g, " ")
        .replace(/\(\s*/g, "( ")
        .replace(/\s*\)/g, " )")
        .replace(/\[\s*/g, "[ ")
        .replace(/\s*\]/g, " ]")
        .replace(/\{\s*/g, "{ ")
        .replace(/\s*\}/g, " }")
        .replace(/([^\w\s])\1+/g, "$1")
        .replace(/^\s*[^\w\s]+|[^\w\s]+\s*$/g, "")
        .replace(/\s+([^\w\s])/g, "$1")
        .replace(/([^\w\s])\s(?=[^\w\s])/g, "$1")
        .trim();
    }

    const failedProducts = []; // Array to track skipped products

    for (const product of products) {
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
          sales_price_a,
          sales_price_b,
          sales_price_c,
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
          purchase,
          sale,
          storage_temp,
          serial,
          batch,
          manfdate,
          expdate,
          locksale,
          banned,
          lockdiscount,
          maintainstock,
          hideproduct,
          refrigerated,
          underdpc,
          undernlem,
          barcode,
          highrisk,
          rxrequired,
          scheduleh1,
          drug_sch,
          min_stock,
          max_stock,
          reorder_qty,
          reorder_level,
          ti,
          hi,
          safety_stock,
          lead_time,
          replenishment_qty,
          procurement_period,
          generic_1,
          generic_2,
          generic_3,
          generic_4,
          generic_5,
          generic_6,
          ther_cif,
          storage_cond,
          route,
          status,
        } = product;

        const {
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
        } = await findOrCreateProductReferences(
          manuf,
          category,
          group,
          sub_group,
          marke_by,
          tax_category,
          generic_1,
          generic_2,
          generic_3,
          generic_4,
          generic_5,
          generic_6,
          ther_cif,
          storage_cond,
          route
        );

        // Create a new product record
        const newProduct = new ProductMaster({
          main: {
            name: cleanName(name),
            code_alias,
            manuf: foundManufacturer._id,
            category: foundCategory._id,
            group: foundGroup._id,
            sub_group: foundSubGroup._id,
            marke_by: foundMarkeBy._id,
            packing,
            purchase_rate,
            cost_price,
            mrp,
            sales_price_a,
            sales_price_b,
            sales_price_c,
            auto_markup,
            min_gp,
            selling_unit,
            sales_disc,
            tax_category: foundTaxCategory._id,
            tax_percentage,
            hsn_code,
            box_qty,
            conversion,
            product_type,
          },
          product_config: {
            purchase,
            sale,
            storage_temp,
            serial,
            batch,
            manfdate,
            expdate,
            locksale,
            banned,
            lockdiscount,
            maintainstock,
            hideproduct,
            refrigerated,
            underdpc,
            undernlem,
            barcode,
            highrisk,
            rxrequired,
            scheduleh1,
            drug_sch,
            min_stock,
            max_stock,
            reorder_qty,
            reorder_level,
            ti,
            hi,
            safety_stock,
            lead_time,
            replenishment_qty,
            procurement_period,
            generic_1: foundGeneric1 ? foundGeneric1._id : null,
            generic_2: foundGeneric2 ? foundGeneric2._id : null,
            generic_3: foundGeneric3 ? foundGeneric3._id : null,
            generic_4: foundGeneric4 ? foundGeneric4._id : null,
            generic_5: foundGeneric5 ? foundGeneric5._id : null,
            generic_6: foundGeneric6 ? foundGeneric6._id : null,
            ther_cif: foundTherCif ? foundTherCif._id : null,
            storage_cond: foundStorageCond ? foundStorageCond._id : null,
            route: foundRoute ? foundRoute._id : null,
          },
          status,
          createdAt: new Date(),
        });

        // Save the product record to the database
        await newProduct.save();
      } catch (err) {
        if (err.code === 11000) {
          console.log(
            `Duplicate product skipped: ${product.name || "Unnamed Product"}`
          );
          failedProducts.push(product.name || "Unnamed Product");
        } else {
          console.error(`Error processing product: ${product.name}`, err);
          throw err;
        }
      }
    }

    res.status(200).json({
      message: "Bulk product data imported successfully!",
      skippedProducts: failedProducts,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to import product data", error });
  }
};
