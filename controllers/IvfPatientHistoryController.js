const IvfPatientHistory = require("../models/IvfPatientHistoryModel");
const mongoose = require('mongoose')
const os = require("os");

exports.createIvfHistory = async (req, res) => {
  try {
    const { uhid, ...otherDetails } = req.body;
    if (!uhid) {
      throw new Error("UHID Not found");
    }
    const deviceName = os.hostname();
    const ivfhistory = await IvfPatientHistory.create({
      uhid,
      ...otherDetails,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    res.status(200).json({
      success: true,
      data: ivfhistory,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Ivf History");
  }
};



exports.getAllPatientHistory = async (req, res) => {
  try {
    const { name, page = 1, pageSize = 10 } = req.query;
    const matchConditions = {};
    if (name) {
      matchConditions["patient.first_name"] = {
        $regex: name,
        $options: "i",
      };
    }
    const skip = (page - 1) * pageSize;
    const ivfHistoryData = await IvfPatientHistory.aggregate([
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      {
        $addFields: {
          patient: { $arrayElemAt: ["$patient", 0] },
        },
      },
      {
        $match: matchConditions,
      },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "investigation_items.service",
          foreignField: "_id",
          as: "servicemasters_details",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "investigation_items.service",
          foreignField: "_id",
          as: "listestmasters_details",
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "prescription_items.medicine_name",
          foreignField: "_id",
          as: "medicineDetails",
        },
      },
      {
        $lookup: {
          from: "frequencies",
          localField: "prescription_items.frequency_name",
          foreignField: "_id",
          as: "frequencyDetails",
        },
      },
      {
        $addFields: {
          investigation_items: {
            $map: {
              input: "$investigation_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    service_name: {
                      $cond: [
                        {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$servicemasters_details",
                                  as: "detail",
                                  cond: {
                                    $eq: ["$$detail._id", "$$item.service"],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$servicemasters_details",
                                    as: "detail",
                                    cond: {
                                      $eq: ["$$detail._id", "$$item.service"],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.service_name",
                              },
                            },
                            0,
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$listestmasters_details",
                                    as: "detail",
                                    cond: {
                                      $eq: ["$$detail._id", "$$item.service"],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.test_name",
                              },
                            },
                            0,
                          ],
                        },
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $addFields: {
          prescription_items: {
            $map: {
              input: "$prescription_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    medicine: {
                      $cond: [
                        {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$medicineDetails",
                                  as: "detail",
                                  cond: {
                                    $eq: [
                                      "$$detail._id",
                                      "$$item.medicine_name",
                                    ],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$medicineDetails",
                                    as: "detail",
                                    cond: {
                                      $eq: [
                                        "$$detail._id",
                                        "$$item.medicine_name",
                                        
                                      ],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.main.name",
                              },
                            },
                            0,
                          ],
                        },
                        null, // Fallback if no matching medicine found
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $addFields: {
          prescription_items: {
            $map: {
              input: "$prescription_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    frequency: {
                      $cond: [
                        {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$frequencyDetails", // Ensure we are using the correct field here
                                  as: "detail",
                                  cond: {
                                    $eq: [
                                      "$$detail._id",
                                      "$$item.frequency_name",
                                    ],
                                  },
                                },
                              },
                            },
                            0, // If a matching frequency is found
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$frequencyDetails", // Ensure proper matching on frequencyDetails
                                    as: "detail",
                                    cond: {
                                      $eq: [
                                        "$$detail._id",
                                        "$$item.frequency_name",
                                      ],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.frequency", // Return the frequency name
                              },
                            },
                            0, // Return the first matched frequency
                          ],
                        },
                        null, // Fallback if no matching frequency is found
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $skip: skip, 
      },
      {
        $limit: parseInt(pageSize), 
      },
      {
        $project: {
          _id: 1,
          uhid: 1,
          date:1,
          time:1,
          status:1,
          investigation_items:1,
          prescription_items: 1,
          disease_items: 1,
          complaint_items: 1,
          allergy_items: 1,
          generalexam_items: 1,
          clinicalexam_items: 1,
          family_history: 1,
          patient: {
            first_name: 1,
            last_name: 1,
            name_suffix: 1,
            guardian_name: 1,
            guardian_type: 1,
            dob: 1,
            gender: 1,
            address: {
              address: 1,
              mobile: 1,
              email: 1,
              country: 1,
              state: 1,
              city: 1,
              aadhar: 1,
            },
            consultant: {
              name: 1,
              _id: 1,
            },
            sponsor: 1,
            department: { department: 1 },
          },
        },
      },
    ]);

    if (ivfHistoryData && ivfHistoryData.length > 0) {
      return res.status(200).json({
        success: true,
        data: ivfHistoryData
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "No data found for this UHID",
      });
    }
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch Ivf History Details");
  }
};



exports.getIvfPatientDetail = async (req, res) => {
  try {
    const { uhid } = req.params;
    const ivfHistoryData = await IvfPatientHistory.aggregate([
      {
        $match: {
          uhid: uhid,
          status: "active",
        },
      },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      {
        $addFields: {
          patient: { $arrayElemAt: ["$patient", 0] },
        },
      },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "investigation_items.service",
          foreignField: "_id",
          as: "servicemasters_details",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "investigation_items.service",
          foreignField: "_id",
          as: "listestmasters_details",
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "prescription_items.medicine_name",
          foreignField: "_id",
          as: "medicineDetails",
        },
      },
      {
        $lookup: {
          from: "frequencies",
          localField: "prescription_items.frequency_name",
          foreignField: "_id",
          as: "frequencyDetails",
        },
      },
      {
        $addFields: {
          investigation_items: {
            $map: {
              input: "$investigation_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    service_name: {
                      $cond: [
                        {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$servicemasters_details",
                                  as: "detail",
                                  cond: {
                                    $eq: ["$$detail._id", "$$item.service"],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$servicemasters_details",
                                    as: "detail",
                                    cond: {
                                      $eq: ["$$detail._id", "$$item.service"],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.service_name",
                              },
                            },
                            0,
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$listestmasters_details",
                                    as: "detail",
                                    cond: {
                                      $eq: ["$$detail._id", "$$item.service"],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.test_name",
                              },
                            },
                            0,
                          ],
                        },
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $addFields: {
          prescription_items: {
            $map: {
              input: "$prescription_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    medicine_name: {
                      $cond: [
                        {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$medicineDetails",
                                  as: "detail",
                                  cond: {
                                    $eq: [
                                      "$$detail._id",
                                      "$$item.medicine_name",
                                    ],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$medicineDetails",
                                    as: "detail",
                                    cond: {
                                      $eq: [
                                        "$$detail._id",
                                        "$$item.medicine_name",
                                      ],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.main.name",
                              },
                            },
                            0,
                          ],
                        },
                        null, // Fallback if no matching medicine found
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $addFields: {
          prescription_items: {
            $map: {
              input: "$prescription_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    frequency_name: {
                      $cond: [
                        {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$frequencyDetails", // Ensure we are using the correct field here
                                  as: "detail",
                                  cond: {
                                    $eq: [
                                      "$$detail._id",
                                      "$$item.frequency_name",
                                    ],
                                  },
                                },
                              },
                            },
                            0, // If a matching frequency is found
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$frequencyDetails", // Ensure proper matching on frequencyDetails
                                    as: "detail",
                                    cond: {
                                      $eq: [
                                        "$$detail._id",
                                        "$$item.frequency_name",
                                      ],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.frequency", // Return the frequency name
                              },
                            },
                            0, // Return the first matched frequency
                          ],
                        },
                        null, // Fallback if no matching frequency is found
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      // Add a stage to combine all investigation_items into one array
      {
        $group: {
          _id: "$uhid",
          patient: { $first: "$patient" },
          investigation_items: { $push: "$investigation_items" },
          prescription_items: { $push: "$prescription_items" },
          disease_items: { $push: "$disease_items" },
          complaint_items: { $push: "$complaint_items" },
          allergy_items: { $push: "$allergy_items" },
          generalexam_items: { $push: "$generalexam_items" },
          clinicalexam_items: { $push: "$clinicalexam_items" },
          family_history: { $push: "$family_history" },
        },
      },
      {
        $project: {
          _id: 1,
          uhid: 1,
          investigation_items: {
            $reduce: {
              input: { $concatArrays: "$investigation_items" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          prescription_items: {
            $reduce: {
              input: { $concatArrays: "$prescription_items" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          disease_items: {
            $reduce: {
              input: { $concatArrays: "$disease_items" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          complaint_items: {
            $reduce: {
              input: { $concatArrays: "$complaint_items" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          allergy_items: {
            $reduce: {
              input: { $concatArrays: "$allergy_items" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          generalexam_items: {
            $reduce: {
              input: { $concatArrays: "$generalexam_items" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          clinicalexam_items: {
            $reduce: {
              input: { $concatArrays: "$clinicalexam_items" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          family_history: {
            $reduce: {
              input: { $concatArrays: "$family_history" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          patient: {
            first_name: 1,
            last_name: 1,
            name_suffix: 1,
            guardian_name: 1,
            guardian_type: 1,
            dob: 1,
            gender: 1,
            address: {
              address: 1,
              mobile: 1,
              email: 1,
              country: 1,
              state: 1,
              city: 1,
              aadhar: 1,
            },
            consultant: {
              name: 1,
              _id: 1,
            },
            sponsor: 1,
            department: { department: 1 },
          },
        },
      },
    ]);

    if (ivfHistoryData && ivfHistoryData.length > 0) {
      return res.status(200).json({
        success: true,
        data: ivfHistoryData[0], 
      });
    }else {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch Ivf History Details");
  }
};




exports.updateIvfPatientHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, oraganisation, ...updateData } = req.body;
    const data = await IvfPatientHistory.findByIdAndUpdate(id, {
      ...updateData,
      status: "active",
      updatedAt: new Date(),
      updatedByDevice,
    });
    res.status(200).json({
      success: true,
      data: data, 
    });
  } catch (err) {
    console.log(err); 
    res.status(400).send("Failed to update IVF Patient History");
  }
};


exports.cancelIvfPatientHistory = async (req, res) => {
  try {
    const { id } = req.params;
    await IvfPatientHistory.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel IVF Patient History");
  }
};

exports.deleteIvfPatientHistory = async (req, res) => {
  try {
    const { id } = req.params;
    await IvfPatientHistory.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete IVF Patient History");
  }
};



exports.getPatientHistoryPrint = async (req, res) => {
  try {
    const { refId } = req.query; // Get the refId from the query
    const matchConditions = {};

    if (refId) {
      matchConditions["_id"] = new mongoose.Types.ObjectId(refId); // Match by the refId (doc ID)
    }

    const ivfHistoryData = await IvfPatientHistory.aggregate([
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      {
        $addFields: {
          patient: { $arrayElemAt: ["$patient", 0] },
        },
      },
      {
        $match: matchConditions, // Match the specific refId
      },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "investigation_items.service",
          foreignField: "_id",
          as: "servicemasters_details",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "investigation_items.service",
          foreignField: "_id",
          as: "listestmasters_details",
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "prescription_items.medicine_name",
          foreignField: "_id",
          as: "medicineDetails",
        },
      },
      {
        $lookup: {
          from: "frequencies",
          localField: "prescription_items.frequency_name",
          foreignField: "_id",
          as: "frequencyDetails",
        },
      },
      {
        $addFields: {
          investigation_items: {
            $map: {
              input: "$investigation_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    service_name: {
                      $cond: [
                        {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$servicemasters_details",
                                  as: "detail",
                                  cond: {
                                    $eq: ["$$detail._id", "$$item.service"],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$servicemasters_details",
                                    as: "detail",
                                    cond: {
                                      $eq: ["$$detail._id", "$$item.service"],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.service_name",
                              },
                            },
                            0,
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$listestmasters_details",
                                    as: "detail",
                                    cond: {
                                      $eq: ["$$detail._id", "$$item.service"],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.test_name",
                              },
                            },
                            0,
                          ],
                        },
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $addFields: {
          prescription_items: {
            $map: {
              input: "$prescription_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    medicine: {
                      $cond: [
                        {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$medicineDetails",
                                  as: "detail",
                                  cond: {
                                    $eq: [
                                      "$$detail._id",
                                      "$$item.medicine_name",
                                    ],
                                  },
                                },
                              },
                            },
                            0, // If a matching medicine is found
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$medicineDetails",
                                    as: "detail",
                                    cond: {
                                      $eq: ["$$detail._id", "$$item.medicine_name"], // Fixed the syntax here
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.main.name",
                              },
                            },
                            0,
                          ],
                        },                        
                        null, // Fallback if no matching medicine found
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $addFields: {
          prescription_items: {
            $map: {
              input: "$prescription_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    frequency: {
                      $cond: [
                        {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$frequencyDetails", // Ensure we are using the correct field here
                                  as: "detail",
                                  cond: {
                                    $eq: [
                                      "$$detail._id",
                                      "$$item.frequency_name",
                                    ],
                                  },
                                },
                              },
                            },
                            0, // If a matching frequency is found
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$frequencyDetails", // Ensure proper matching on frequencyDetails
                                    as: "detail",
                                    cond: {
                                      $eq: [
                                        "$$detail._id",
                                        "$$item.frequency_name",
                                      ],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.frequency", // Return the frequency name
                              },
                            },
                            0, // Return the first matched frequency
                          ],
                        },
                        null, // Fallback if no matching frequency is found
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $project: {
          _id: 1,
          uhid: 1,
          date: 1,
          time: 1,
          status: 1,
          investigation_items: 1,
          prescription_items: 1,
          disease_items: 1,
          complaint_items: 1,
          allergy_items: 1,
          generalexam_items: 1,
          clinicalexam_items: 1,
          family_history: 1,
          patient: {
            first_name: 1,
            last_name: 1,
            name_suffix: 1,
            guardian_name: 1,
            guardian_type: 1,
            dob: 1,
            gender: 1,
            address: {
              address: 1,
              mobile: 1,
              email: 1,
              country: 1,
              state: 1,
              city: 1,
              aadhar: 1,
            },
            consultant: {
              name: 1,
              _id: 1,
            },
            sponsor: 1,
            department: { department: 1 },
          },
        },
      },
    ]);

    if (ivfHistoryData && ivfHistoryData.length > 0) {
      return res.status(200).json({
        success: true,
        data: ivfHistoryData[0],
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "No data found for the given RefId",
      });
    }
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch IVF History Details");
  }
};


exports.getIvfPatientDetailPrint = async (req, res) => {
  try {
    const { refId } = req.query;
    const ivfHistoryData = await IvfPatientHistory.aggregate([
      {
        $match: {
          uhid: refId,
          status: "active",
        },
      },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      {
        $addFields: {
          patient: { $arrayElemAt: ["$patient", 0] },
        },
      },
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "investigation_items.service",
          foreignField: "_id",
          as: "servicemasters_details",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "investigation_items.service",
          foreignField: "_id",
          as: "listestmasters_details",
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "prescription_items.medicine_name",
          foreignField: "_id",
          as: "medicineDetails",
        },
      },
      {
        $lookup: {
          from: "frequencies",
          localField: "prescription_items.frequency_name",
          foreignField: "_id",
          as: "frequencyDetails",
        },
      },
      {
        $addFields: {
          investigation_items: {
            $map: {
              input: "$investigation_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    service_name: {
                      $cond: [
                        {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$servicemasters_details",
                                  as: "detail",
                                  cond: {
                                    $eq: ["$$detail._id", "$$item.service"],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$servicemasters_details",
                                    as: "detail",
                                    cond: {
                                      $eq: ["$$detail._id", "$$item.service"],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.service_name",
                              },
                            },
                            0,
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$listestmasters_details",
                                    as: "detail",
                                    cond: {
                                      $eq: ["$$detail._id", "$$item.service"],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.test_name",
                              },
                            },
                            0,
                          ],
                        },
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $addFields: {
          prescription_items: {
            $map: {
              input: "$prescription_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    medicine_name: {
                      $cond: [
                        {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$medicineDetails",
                                  as: "detail",
                                  cond: {
                                    $eq: [
                                      "$$detail._id",
                                      "$$item.medicine_name",
                                    ],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$medicineDetails",
                                    as: "detail",
                                    cond: {
                                      $eq: [
                                        "$$detail._id",
                                        "$$item.medicine_name",
                                      ],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.main.name",
                              },
                            },
                            0,
                          ],
                        },
                        null, // Fallback if no matching medicine found
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $addFields: {
          prescription_items: {
            $map: {
              input: "$prescription_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    frequency_name: {
                      $cond: [
                        {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$frequencyDetails", // Ensure we are using the correct field here
                                  as: "detail",
                                  cond: {
                                    $eq: [
                                      "$$detail._id",
                                      "$$item.frequency_name",
                                    ],
                                  },
                                },
                              },
                            },
                            0, // If a matching frequency is found
                          ],
                        },
                        {
                          $arrayElemAt: [
                            {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$frequencyDetails", // Ensure proper matching on frequencyDetails
                                    as: "detail",
                                    cond: {
                                      $eq: [
                                        "$$detail._id",
                                        "$$item.frequency_name",
                                      ],
                                    },
                                  },
                                },
                                as: "detail",
                                in: "$$detail.frequency", // Return the frequency name
                              },
                            },
                            0, // Return the first matched frequency
                          ],
                        },
                        null, // Fallback if no matching frequency is found
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      // Add a stage to combine all investigation_items into one array
      {
        $group: {
          _id: "$uhid",
          patient: { $first: "$patient" },
          investigation_items: { $push: "$investigation_items" },
          prescription_items: { $push: "$prescription_items" },
          disease_items: { $push: "$disease_items" },
          complaint_items: { $push: "$complaint_items" },
          allergy_items: { $push: "$allergy_items" },
          generalexam_items: { $push: "$generalexam_items" },
          clinicalexam_items: { $push: "$clinicalexam_items" },
          family_history: { $push: "$family_history" },
        },
      },
      {
        $project: {
          _id: 1,
          uhid: 1,
          investigation_items: {
            $reduce: {
              input: { $concatArrays: "$investigation_items" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          prescription_items: {
            $reduce: {
              input: { $concatArrays: "$prescription_items" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          disease_items: {
            $reduce: {
              input: { $concatArrays: "$disease_items" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          complaint_items: {
            $reduce: {
              input: { $concatArrays: "$complaint_items" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          allergy_items: {
            $reduce: {
              input: { $concatArrays: "$allergy_items" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          generalexam_items: {
            $reduce: {
              input: { $concatArrays: "$generalexam_items" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          clinicalexam_items: {
            $reduce: {
              input: { $concatArrays: "$clinicalexam_items" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          family_history: {
            $reduce: {
              input: { $concatArrays: "$family_history" },
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] },
            },
          },
          patient: {
            first_name: 1,
            last_name: 1,
            name_suffix: 1,
            guardian_name: 1,
            guardian_type: 1,
            uhid:1,
            dob: 1,
            gender: 1,
            address: {
              address: 1,
              mobile: 1,
              email: 1,
              country: 1,
              state: 1,
              city: 1,
              aadhar: 1,
            },
            consultant: {
              name: 1,
              _id: 1,
            },
            sponsor: 1,
            department: { department: 1 },
          },
        },
      },
    ]);

    if (ivfHistoryData && ivfHistoryData.length > 0) {
      return res.status(200).json({
        success: true,
        data: ivfHistoryData[0], 
      });
    }else {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch Ivf History Details");
  }
};
