const DepartmentListMaster = require("../models/ArtificialDepartmentServiceModel");
const DepartmentModel = require("../models/DepartmentModel");
const mongoose = require("mongoose");
const {
  parseExcelData,
  findOrCreatePriceListReferences,
} = require("../service/bulkImportDepartmentListMaster");

exports.createDepartmentListMaster = async (req, res) => {
  try {
    const { inputValues, status, department_list_name } = req.body;

    // Check if the price list already exists
    const existingPriceList = await DepartmentListMaster.findOne({
      department_list_name,
    });

    let results;
    if (existingPriceList) {
      // If the price list exists, update the input values
      const updatedInputValues = await Promise.all(
        inputValues.map(async (input) => {
          // Convert the input service to ObjectId correctly
          const serviceId = new mongoose.Types.ObjectId(input.service); // This is the correct way

          // Check if the service already exists in the document
          const existingDocument = await DepartmentListMaster.findOne({
            "inputValues.service": serviceId,
            department_list_name, // Ensure we update the correct price list
          });

          if (existingDocument) {
            // If the document exists, update the input values
            const updatedDocument = await DepartmentListMaster.findByIdAndUpdate(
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
            const updatedPriceList = await DepartmentListMaster.findOneAndUpdate(
              { department_list_name }, // Update the correct price list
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
      const newPriceList = await DepartmentListMaster.create({
        inputValues,
        department_list_name,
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
    const data = await DepartmentListMaster.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    )
      .populate("department_list_name")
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
      mainGroupName,
      subGroupName,
      departmentName,
      serviceName,
      type,
    } = req.query;
   console.log(departmentName);
    // Convert mainGroupName and subGroupName to ObjectId if they exist
    const departmenrId = departmentName
      ? new mongoose.Types.ObjectId(departmentName)
      : null;
    const mainGroupId = mainGroupName
      ? new mongoose.Types.ObjectId(mainGroupName)
      : null;
    const subGroupId = subGroupName
      ? new mongoose.Types.ObjectId(subGroupName)
      : null;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Define the pipeline with optimizations
    const pipeline = [
      {
        $match: {
          ...(departmenrId && { department_list_name: departmenrId }),
        },
      },
      {
        $lookup: {
          from: "departments",
          localField: "department_list_name",
          foreignField: "_id",
          as: "departmentsData",
          pipeline: [{ $project: { name: 1 } }],
        },
      },
      { $unwind: { path: "$departmentsData", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "servicemasters",
          localField: "inputValues.service",
          foreignField: "_id",
          as: "serviceData",
          pipeline: [
            {
              $project: {
                service_name: 1,
                type: 1,
                main_group: 1,
                sub_group: 1,
              },
            },
          ],
        },
      },
      { $unwind: { path: "$serviceData", preserveNullAndEmptyArrays: true } },
      {
        $match: {
          ...(mainGroupId && { "serviceData.main_group": mainGroupId }),
          ...(subGroupId && { "serviceData.sub_group": subGroupId }),
          ...(type && { "serviceData.type": type }),
          ...(serviceName && {
            "serviceData.service_name": {
              $regex: serviceName, // Regex search for service_name
              $options: "i", // Case-insensitive
            },
          }),
        },
      },
      { $skip: skip },
      { $limit: limitNum },
      { $sort: { createdAt: -1 } },
    ];

    const [result, totalCount] = await Promise.all([
      DepartmentListMaster.aggregate(pipeline),
      DepartmentListMaster.aggregate([...pipeline, { $count: "total" }]),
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
        department_list_name,
        service,
        description,
        "Def Disc": defDisc,
        Dis_App: disApp,
        "Ipd Charge": ipdCharge,
        "NABH Ipd Char": nabhIpdChar,
        "NABH Opd Char": nabhOpdChar,
        "OPD Charge": opdCharge,
        status,
      } = product;
      const { foundDepartment, foundService } =
        await findOrCreatePriceListReferences(department_list_name, service);
      const newPriceList = new DepartmentListMaster({
        department_list_name: foundDepartment._id,
        inputValues: [
          {
            service: foundService._id,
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

exports.updateDepartmentListMaster = async (req, res) => {
  try {
    // Extract updatedData from the request body
    const { updatedData, department_list_name } = req.body;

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
          message: `Input values are required for update in DepartmentListMaster with ID: ${_id}`,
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

        // Update the matching row directly based on department_list_name and inputValues._id
        const updateResult = await DepartmentListMaster.updateOne(
          {
            department_list_name: new mongoose.Types.ObjectId(department_list_name), // Match by department_list_name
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

exports.duplicatePriceListsBySponsor = async (req, res) => {
  try {
    const { existingDepartmenrId, newDepartmenrId } = req.body;

    // Validate input
    if (!existingDepartmenrId || !newDepartmenrId) {
      return res
        .status(400)
        .json({
          error: "Both existingDepartmenrId and newDepartmenrId are required.",
        });
    }

    // Find all price lists associated with the existing sponsor
    const priceLists = await DepartmentListMaster.find({
      department_list_name: existingDepartmenrId,
    });

    if (priceLists.length === 0) {
      return res
        .status(404)
        .json({ error: "No price lists found for the existing sponsor." });
    }

    // Duplicate each price list for the new sponsor
    const duplicatedPriceLists = await Promise.all(
      priceLists.map((priceList) => {
        const newPriceList = new DepartmentListMaster({
          department_list_name: new mongoose.Types.ObjectId(newDepartmenrId), // Assign new sponsor ID
          inputValues: priceList.inputValues, // Copy services and discounts
        });
        return newPriceList.save(); // Save the new price list
      })
    );

    // Return success response
    res.status(201).json({
      message: `Successfully duplicated ${duplicatedPriceLists.length} price lists for the new sponsor.`,
      duplicatedPriceLists,
    });
  } catch (error) {
    console.error("Error duplicating price lists:", error.message);
    res.status(500).json({ error: "Internal server error." });
  }
};

exports.findPriceListsByServiceIds = async (req, res) => {
  try {
    const { serviceIds } = req.body;
    const { DepartmentName } = req.query;

    const departmenrId = DepartmentName
      ? new mongoose.Types.ObjectId(DepartmentName)
      : null;

    // Prepare an array to hold the results
    let priceLists = [];

    // Query for each serviceId and accumulate results
    for (let id of serviceIds) {
      const objectId = new mongoose.Types.ObjectId(id);
      const priceList = await DepartmentListMaster.find({
        department_list_name: departmenrId,
        "inputValues.service": objectId,
      });

      // Append the results for each serviceId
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

      serviceName,
      type,
    } = req.query;

    // Convert mainGroupName and subGroupName to ObjectId if they exist
    const departmenrId = await DepartmentModel.findOne({status:"default"})._id;
    const mainGroupId = mainGroupName
      ? new mongoose.Types.ObjectId(mainGroupName)
      : null;
    const subGroupId = subGroupName
      ? new mongoose.Types.ObjectId(subGroupName)
      : null;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Define the pipeline with optimizations
    const pipeline = [
      {
        $match: {
          ...(departmenrId && { department_list_name: departmenrId }),
        },
      },
      {
        $lookup: {
          from: "departments",
          localField: "department_list_name",
          foreignField: "_id",
          as: "departmentsData",
          pipeline: [{ $project: { name: 1 } }],
        },
      },
      { $unwind: { path: "$departmentsData", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "servicemasters",
          localField: "inputValues.service",
          foreignField: "_id",
          as: "serviceData",
          pipeline: [
            {
              $project: {
                service_name: 1,
                type: 1,
                main_group: 1,
                sub_group: 1,
              },
            },
          ],
        },
      },
      { $unwind: { path: "$serviceData", preserveNullAndEmptyArrays: true } },
      {
        $match: {
          ...(mainGroupId && { "serviceData.main_group": mainGroupId }),
          ...(subGroupId && { "serviceData.sub_group": subGroupId }),
          ...(type && { "serviceData.type": type }),
          ...(serviceName && {
            "serviceData.service_name": {
              $regex: serviceName, // Regex search for service_name
              $options: "i", // Case-insensitive
            },
          }),
        },
      },
      { $skip: skip },
      { $limit: limitNum },
      { $sort: { createdAt: -1 } },
    ];

    const [result, totalCount] = await Promise.all([
      DepartmentListMaster.aggregate(pipeline),
      DepartmentListMaster.aggregate([...pipeline, { $count: "total" }]),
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
