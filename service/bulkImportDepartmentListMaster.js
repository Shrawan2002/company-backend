const excelToJson = require("convert-excel-to-json");
const Departments = require("../models/DepartmentModel");
const Services = require("../models/ServiceModel");

exports.parseExcelData = (file) => {
  return new Promise((resolve, reject) => {
    try {
      const result = excelToJson({
        source: file.buffer,
        header: { rows: 1 },
        columnToKey: {
          A: "department_list_name",
          B: "service",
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

exports.findOrCreatePriceListReferences = async (Department, Service) => {
  try {
    // Ensure names are strings
    Department = String(Department);
    Service = String(Service);

    // Find or create manufacturer
    let foundDepartment = await Departments.findOneAndUpdate(
      { department: Department },
      { $setOnInsert: { createdAt: new Date() } },
      { upsert: true, new: true, runValidators: true }
    );

    // Find or create category
    let foundService = await Services.findOneAndUpdate(
      { service_name: Service },
      { $setOnInsert: { createdAt: new Date() } },
      { upsert: true, new: true, runValidators: true }
    );

    return {
      foundDepartment,
      foundService,
    };
  } catch (error) {
    console.error("Error finding or creating references:", error);
    throw new Error("Error processing references");
  }
};
