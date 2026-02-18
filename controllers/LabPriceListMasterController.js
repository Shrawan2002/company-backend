const LabPriceListMaster = require("../models/LabPriceListMaster");
const SponsorModel = require("../models/SponsorModel");
const mongoose = require("mongoose");
const {
  parseExcelData,
  findOrCreatePriceListReferences,
} = require("../service/bulkImportLabPriceMaster");

exports.createPriceListMaster = async (req, res) => {
  try {
    const { inputValues, status, price_list_name } = req.body;
 
    // Check if the price list already exists
    const existingPriceList = await LabPriceListMaster.findOne({
      price_list_name,
    });

    let results;
    if (existingPriceList) {
      // If the price list exists, update the input values
      const updatedInputValues = await Promise.all(
        inputValues.map(async (input) => {
          // Convert the input service to ObjectId correctly
          const serviceId = new mongoose.Types.ObjectId(input.service); // This is the correct way

          // Check if the service already exists in the document
          const existingDocument = await LabPriceListMaster.findOne({
            "inputValues.service": serviceId,
            price_list_name, // Ensure we update the correct price list
          });

          if (existingDocument) {
            // If the document exists, update the input values
            const updatedDocument = await LabPriceListMaster.findByIdAndUpdate(
              existingDocument._id, // Find by the document ID
              {
                $set: {
                  "inputValues.$": input, // Update the matched input field
                  status,
                  updatedAt: new Date(),
                },
              },
              { new: true } // Return the updated document
            );
            return updatedDocument;
          } else {
            // If the document does not exist, add new input value to the price list
            const updatedPriceList = await LabPriceListMaster.findOneAndUpdate(
              { price_list_name }, // Update the correct price list
              {
                $push: { inputValues: input }, // Add new input value
                status,
                updatedAt: new Date(),
              },
              { new: true } // Return the updated document
            );
            return updatedPriceList;
          }
        })
      );

      results = updatedInputValues; // Store the result of all updates/insertions
    } else {
      // If the price list does not exist, create a new one
      const newPriceList = await PriceListMaster.create({
        inputValues,
        price_list_name,
        status,
        createdAt: new Date(),
      });
      results = [newPriceList];
    }

    // Return a successful response
    res.status(200).json({
      success: true,
      data: results,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message); // Return error message if any
  }
};

exports.getPriceListdropdown = async (req, res) => {
  try {
    const data = await LabPriceListMaster.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    )
      .populate("price_list_name")
      .populate("inputValues.service");

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllPriceList = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      mainGroupNamee,
      subGroupNamee,
      sponsorName,
      testName,
    } = req.query;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Convert mainGroupName and subGroupName to ObjectId if they exist
    const sponsorId = sponsorName
      ? new mongoose.Types.ObjectId(sponsorName)
      : null;
    const mainGroupId = mainGroupNamee
      ? new mongoose.Types.ObjectId(mainGroupNamee)
      : null;
    const subGroupId = subGroupNamee
      ? new mongoose.Types.ObjectId(subGroupNamee)
      : null;

    const pipeline = [
      {
        $match: {
          ...(sponsorId && { price_list_name: sponsorId }),
        },
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "price_list_name",
          foreignField: "_id",
          as: "sponsorsData",
          pipeline: [{ $project: { name: 1 } }],
        },
      },
      { $unwind: { path: "$sponsorsData", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "listestmasters",
          localField: "inputValues.test",
          foreignField: "_id",
          as: "testData",
          pipeline: [
            {
              $project: { test_name: 1, type: 1, main_group: 1, sub_group: 1 },
            },
          ],
        },
      },
      { $unwind: { path: "$testData", preserveNullAndEmptyArrays: true } },
      {
        $match: {
          ...(mainGroupId && { "testData.main_group": mainGroupId }), // Match ObjectId
          ...(subGroupId && { "testData.sub_group": subGroupId }), // Match ObjectId
          ...(testName && {
            "testData.test_name": {
              $regex: testName, // Regex search for service_name
              $options: "i", // Case-insensitive
            },
          }),
        },
      },
      { $skip: skip },
      { $limit: limitNum },
    ];

    const [result, totalCount] = await Promise.all([
      LabPriceListMaster.aggregate(pipeline),
      LabPriceListMaster.aggregate([...pipeline, { $count: "total" }]),
    ]);

    const totalDocuments = totalCount.length > 0 ? totalCount[0].total : 0;

    res.status(200).json({
      success: true,
      data: result,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalDocuments / limitNum),
        totalCount: totalDocuments,
        limit,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};

exports.bulkImportPriceList = async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: "Please upload a file!" });
    }
    const products = await parseExcelData(file);
    for (const product of products) {
      const {
        price_list_name,
        test,
        description,
        "Def Disc": defDisc,
        Dis_App: disApp,
        "Ipd Charge": ipdCharge,
        "NABH Ipd Char": nabhIpdChar,
        "NABH Opd Char": nabhOpdChar,
        "OPD Charge": opdCharge,
      } = product;
      const { foundSponsor, foundLisTest } =
        await findOrCreatePriceListReferences(price_list_name, test);
      const newPriceList = new LabPriceListMaster({
        price_list_name: foundSponsor._id,
        inputValues: [
          {
            test: foundLisTest._id,
            Description: description,
            "Def Disc": defDisc,
            Dis_App: disApp,
            "Ipd Charge": ipdCharge,
            "NABH Ipd Char": nabhIpdChar,
            "NABH Opd Char": nabhOpdChar,
            "OPD Charge": opdCharge,
          },
        ],
      });
      await newPriceList.save();
    }

    res
      .status(200)
      .json({ message: "Bulk product data imported successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to import product data", error });
  }
};

exports.updatePriceListMaster = async (req, res) => {
  try {
    // Extract updatedData from the request body
    const { updatedData, price_list_name } = req.body;

    // Validate updatedData
    if (!Array.isArray(updatedData) || updatedData.length === 0) {
      return res
        .status(400)
        .json({ message: "Updated data is required for update." });
    }

    // Loop through each item in updatedData to process updates
    for (const updatedInput of updatedData) {
      const { inputValues, _id } = updatedInput;

      // Validate the presence of the inputValues and process each inputValue
      if (!Array.isArray(inputValues) || inputValues.length === 0) {
        return res.status(400).json({
          message: `Input values are required for update in PriceListMaster with ID: ${_id}`,
        });
      }

      // Loop through each inputValue to update its fields
      for (const inputValue of inputValues) {
        const { _id: inputValueId, ...updates } = inputValue;

        // Validate inputValue._id and ensure it's a valid ObjectId
        if (!inputValueId || !mongoose.Types.ObjectId.isValid(inputValueId)) {
          return res
            .status(400)
            .json({ message: `Invalid inputValue._id: ${inputValueId}` });
        }

        // Update the matching row directly based on price_list_name and inputValues._id
        const updateResult = await LabPriceListMaster.updateOne(
          {
            price_list_name: new mongoose.Types.ObjectId(price_list_name), // Match by price_list_name
            "inputValues._id": new mongoose.Types.ObjectId(inputValueId), // Match by inputValues._id
          },
          {
            $set: {
              "inputValues.$.Description": updates.Description,
              "inputValues.$.Def Disc": updates["Def Disc"],
              "inputValues.$.Dis_App": updates.Dis_App,
              "inputValues.$.Ipd Charge": updates["Ipd Charge"],
              "inputValues.$.NABH Ipd Char": updates["NABH Ipd Char"],
              "inputValues.$.NABH Opd Char": updates["NABH Opd Char"],
              "inputValues.$.OPD Charge": updates["OPD Charge"],
              "inputValues.$.Status": updates.Status,
            },
          }
        );

        // Optionally, you can check if the update was successful and handle it
        if (updateResult.modifiedCount === 0) {
          return res.status(404).json({
            message: `No matching inputValue found with ID: ${inputValueId}`,
          });
        }
      }
    }

    // Respond with a success message
    res.status(200).json({
      success: true,
      message: "Selected rows updated successfully.",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error, please try again later",
      error: error.message,
    });
  }
};

exports.findPriceListsByLabIds = async (req, res) => {
  try {
    const { serviceIds } = req.body;
    const { sponsorName } = req.query;

    const sponsorId = sponsorName
      ? new mongoose.Types.ObjectId(sponsorName)
      : null;

    // Prepare an array to hold the results
    let priceLists = [];

    // Loop through each serviceId and query individually
    for (let id of serviceIds) {
      const objectId = new mongoose.Types.ObjectId(id);
      const priceList = await LabPriceListMaster.find({
        price_list_name: sponsorId,
        "inputValues.test": objectId,
      });

      // Append the results for each serviceId (duplicates will be preserved)
      priceLists = [...priceLists, ...priceList];
    }

    res.status(200).json({
      success: true,
      data: priceLists,
    });
  } catch (err) {
    console.error("Error fetching price lists by service IDs:", err);
    res.status(400).json({
      success: false,
      message: "Failed to fetch price lists",
      error: err.message,
    });
  }
};

exports.getAllPriceListByDefault = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 8,
      mainGroupName,
      subGroupName,
      testName,
    } = req.query;

    console.log(mainGroupName, subGroupName); // Debugging line

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Convert mainGroupName and subGroupName to ObjectId if they exist
    const sponsorId = await SponsorModel.findOne({status:"default"})._id;
    const mainGroupId = mainGroupName
      ? new mongoose.Types.ObjectId(mainGroupName)
      : null;
    const subGroupId = subGroupName
      ? new mongoose.Types.ObjectId(subGroupName)
      : null;

    const pipeline = [
      {
        $match: {
          ...(sponsorId && { price_list_name: sponsorId }),
        },
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "price_list_name",
          foreignField: "_id",
          as: "sponsorsData",
          pipeline: [{ $project: { name: 1 } }],
        },
      },
      { $unwind: { path: "$sponsorsData", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "listestmasters",
          localField: "inputValues.test",
          foreignField: "_id",
          as: "testData",
          pipeline: [
            {
              $project: { test_name: 1, type: 1, main_group: 1, sub_group: 1 },
            },
          ],
        },
      },
      { $unwind: { path: "$testData", preserveNullAndEmptyArrays: true } },
      {
        $match: {
          ...(mainGroupId && { "testData.main_group": mainGroupId }), // Match ObjectId
          ...(subGroupId && { "testData.sub_group": subGroupId }), // Match ObjectId
          ...(testName && {
            "testData.test_name": {
              $regex: testName, // Regex search for service_name
              $options: "i", // Case-insensitive
            },
          }),
        },
      },
      { $skip: skip },
      { $limit: limitNum },
    ];

    const [result, totalCount] = await Promise.all([
      LabPriceListMaster.aggregate(pipeline),
      LabPriceListMaster.aggregate([...pipeline, { $count: "total" }]),
    ]);

    const totalDocuments = totalCount.length > 0 ? totalCount[0].total : 0;

    res.status(200).json({
      success: true,
      data: result,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalDocuments / limitNum),
        totalCount: totalDocuments,
        limit,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};


