const excelToJson = require("convert-excel-to-json");
const ListestMaster = require("../models/LisTestMasterModel"); // Replace with the actual path to your model file
const MainGroup = require("../models/LisTestMainGroupMasterModel"); // Replace with the actual path to your MainGroup model
const CategoryMaster = require("../models/LisCategoryMasterModel"); // Replace with the actual path to your CategoryMaster model
const Testsubgroup = require("../models/TestSubGroupMasterModel"); // Replace with the actual path to your Testsubgroup model
const ListestItemMaster = require("../models/LisTestItemMasterModel"); // Replace with the actual path to your ListestItemMaster model
const mongoose = require("mongoose");

// Helper function to find ObjectId by name
const findObjectIdByName = async (model, name, value) => {
  const found = await model.findOneAndUpdate(
    { [name]: value }, // Use bracket notation to create the dynamic key
    { $setOnInsert: { status: "active", createdAt: new Date() } },
    { upsert: true, new: true, runValidators: true }
  );

  // Log the found ObjectId
  console.log(found._id);
  return found ? found._id : null; // Return ObjectId or null if not found
};

// Parse Excel data for ListestMaster
const parseListestMasterExcelData = (file) => {
  return new Promise((resolve, reject) => {
    const result = excelToJson({
      source: file.buffer,
      header: { rows: 1 },
      columnToKey: {
        A: "test_name",
        B: "test_code",
        C: "main_group", // Name of the main group
        D: "charge",
        E: "sub_group", // Name of the sub group
        F: "min_charge",
        G: "max_charge",
        H: "test_item_name", // Name of the test item
        I: "res_formula",
        J: "status",
      },
    });

    if (result.Sheet1) {
      const parsedData = result.Sheet1.map((record) => ({
        test_name: record.test_name,
        test_code: record.test_code || "",
        main_group: record.main_group || "", // Keep as name for lookup later
        charge: record.charge,
        sub_group: record.sub_group || "", // Keep as name for lookup later
        min_charge: record.min_charge || "",
        max_charge: record.max_charge || "",
        test_item_name: record.test_item_name
          ? [
              {
                res_formula: record.res_formula,
                name: record.test_item_name, // Keep as name for lookup later
              },
            ]
          : [],
        status: record.status || "active",
        createdAt: new Date(),
      }));

      resolve(parsedData);
    } else {
      reject("No data found in the Excel file");
    }
  });
};

// Bulk import ListestMaster data with name lookup
// Bulk import ListestMaster data with name lookup
exports.bulkImportListestMaster = async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: "Please upload a file!" });
    }

    const listestMasterData = await parseListestMasterExcelData(file);

    const recordsMap = {}; // Temporary object to store records by test_name

    for (const record of listestMasterData) {
      const { main_group, category, sub_group, test_item_name } = record;

      // Find ObjectIds by names
      const mainGroupId = await findObjectIdByName(
        MainGroup,
        "main_group",
        main_group
      );
      const subGroupId = await findObjectIdByName(
        Testsubgroup,
        "sub_group",
        sub_group
      );

      if (!mainGroupId ||  !subGroupId) {
        // Skip if any required reference is not found
        continue;
      }

      // Create a key for the record based on the test_name
      const recordKey = record.test_name;

      // Initialize the record in the map if it doesn't exist
      if (!recordsMap[recordKey]) {
        recordsMap[recordKey] = {
          ...record,
          main_group: mainGroupId,
          // category: categoryId,
          sub_group: subGroupId,
          test_item_name: [], // Start with an empty array for test items
        };
      }

      // Find ObjectIds for new test items and add to the existing record's test_item_name
      const testItemIds = await Promise.all(
        test_item_name.map(async (item) => {
          const testItemId = await findObjectIdByName(
            ListestItemMaster,
            "test_item_name",
            item.name
          );
          return testItemId ? { ...item, test_item_name: new mongoose.Types.ObjectId(testItemId) } : null; // Include found Id or null
        })
      );

      // Filter out any null values and add to the record's test_item_name array
      const validTestItems = testItemIds.filter((item) => item !== null);
      recordsMap[recordKey].test_item_name.push(...validTestItems);
    }

    // Convert the recordsMap object to an array for insertion
    const validRecords = Object.values(recordsMap);

    // Insert all valid records into the database
    await ListestMaster.insertMany(validRecords);

    res
      .status(200)
      .json({
        message: "Bulk data imported successfully!",
        importedCount: validRecords.length,
      });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to import data", error });
  }
};
