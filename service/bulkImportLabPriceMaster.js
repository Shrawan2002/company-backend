const excelToJson = require("convert-excel-to-json");
const Sponsors = require("../models/SponsorModel");
const LisTestMasterModel = require("../models/LisTestMasterModel");

exports.parseExcelData = (file) => {
  return new Promise((resolve, reject) => {
    try {
      const result = excelToJson({
        source: file.buffer,
        header: { rows: 1 },
        columnToKey: {
          A: "price_list_name",
          B: "test",
          C: "description",
          D: "Def Disc",
          E: "Dis_App",
          F: "Ipd Charge",
          G: "NABH Ipd Char",
          H: "NABH Opd Char",
          I: "OPD Charge",
          J: "status",
        },
      });

      if (result.Sheet1 && result.Sheet1.length > 0) {
        resolve(result.Sheet1);
      } else {
        reject("No data found in the Excel file");
      }
    } catch (error) {
      reject(`Error parsing Excel file: ${error.message}`);
    }
  });
};

exports.findOrCreatePriceListReferences = async (Sponsor, Test) => {
  try {
    // Ensure names are strings
    Sponsor = String(Sponsor);
    Test = String(Test);

    // Find or create manufacturer
    let foundSponsor = await Sponsors.findOneAndUpdate(
      { name: Sponsor },
      { $setOnInsert: { createdAt: new Date() } },
      { upsert: true, new: true, runValidators: true }
    );

    // Find or create category
    let foundLisTest = await LisTestMasterModel.findOneAndUpdate(
      { test_name: Test },
      { $setOnInsert: { createdAt: new Date() } },
      { upsert: true, new: true, runValidators: true }
    );

    return {
      foundSponsor,
      foundLisTest,
    };
  } catch (error) {
    console.error("Error finding or creating references:", error);
    throw new Error("Error processing references");
  }
};
