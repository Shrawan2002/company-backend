const excelToJson = require("convert-excel-to-json");
const City = require("../models/CityMasterModel");
const State = require("../models/StateMasterModel");

// Helper function to find or create a state
async function findOrCreateState(stateName) {
  let state = await State.findOne({ name: stateName });
  if (!state) {
    state = new State({ name: stateName });
    await state.save();
  }
  return state._id;
}

// Service function for bulk import
exports.bulkImport = async (filePath) => {
  const result = excelToJson({
    sourceFile: filePath,
    header: { rows: 1 }, // First row as headers
    columnToKey: {
      A: "state", // Replace with actual column names
      B: "city",
      C: "status",
    },
  });

  const sheetName = Object.keys(result)[0]; // Get first sheet name
  const data = result[sheetName];

  const cities = [];
  for (const row of data) {
    const stateId = await findOrCreateState(row.state);
    cities.push({
      state: stateId,
      city: row.city,
      status: row.status || "active",
      createdAt: new Date(),
    });
  }

  return City.insertMany(cities);
};
