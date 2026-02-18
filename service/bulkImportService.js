const Group = require("../models/GroupModel");
const SubGroup = require("../models/SubGroupModel");
const excelToJson = require("convert-excel-to-json");

// Parse the uploaded Excel data
exports.parseExcelData = (file) => {
  return new Promise((resolve, reject) => {
    const result = excelToJson({
      source: file.buffer,
      header: { rows: 1 },
      columnToKey: {
        A: "service_name",
        B: "type",
        C: "service_code",
        D: "main_group_name",
        E: "sub_group_name",
        F: "status",
      },
    });

    if (result.Sheet1) {
      resolve(result.Sheet1);
    } else {
      reject("No data found in the Excel file");
    }
  });
};

// Find or create main_group and sub_group by name
exports.findOrCreateGroupSubGroup = async (mainGroupName, subGroupName) => {
  try {
    // Ensure names are strings
    mainGroupName = String(mainGroupName);
    subGroupName = String(subGroupName);

    // Find or create main_group
    let main_group = await Group.findOneAndUpdate(
      { groupname: mainGroupName },
      { $setOnInsert: { status: "active", createdAt: new Date() } },
      { upsert: true, new: true, runValidators: true }
    );

    // Find or create sub_group
    let sub_group = await SubGroup.findOneAndUpdate(
      { subgroupname: subGroupName, groupname: main_group._id },
      { $setOnInsert: { status: "active", createdAt: new Date() } },
      { upsert: true, new: true, runValidators: true }
    );

    return { main_group, sub_group };
  } catch (error) {
    console.error("Error finding or creating group/subgroup:", error);
    throw new Error("Error processing groups or subgroups");
  }
};
