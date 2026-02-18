const IpdRequisitionModel = require("../models/IpdRequisitionModel");
const os = require("os");

exports.createIpdRequisition = async (req, res) => {
  try {
    const deviceName = os.hostname();
    const data = await IpdRequisitionModel.create({
      ...req.body,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to Ipd requisition");
  }
};

exports.getAllIpdRequisition = async (req, res) => {
  try {
    const { name } = req.query;
    const matchConditions = {};
    if (name) {
      matchConditions["patient.first_name"] = {
        $regex: name,
        $options: "i",
      };
    }
    const ipdRequisition = await IpdRequisitionModel.aggregate([
      // Lookup to join the "patientregisterations" collection
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $match: matchConditions, // Apply the match condition dynamically
      },
      // Lookup to join the "sponsors" collection
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },

      // Lookup to join the "pharmacyproductmasters" collection to populate medicine_name
      {
        $lookup: {
          from: "pharmacyproductmasters", // Collection to join
          localField: "medicine.medicine_name", // The field from OpdRequisitionModel to match
          foreignField: "_id", // The field in pharmacyproductmasters to match
          as: "medicine_details", // New field to hold the populated details
        },
      },

      // Lookup to join the "frequencies" collection to populate frequency_name
      {
        $lookup: {
          from: "frequencies", // Collection to join
          localField: "medicine.frequency_name", // The field from OpdRequisitionModel to match
          foreignField: "_id", // The field in frequencies to match
          as: "frequency_details", // New field to hold the populated details
        },
      },

      // Lookup to join service master collections
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_servicemasters",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_listestmasters",
        },
      },

      // Consolidate service items by merging service details
      {
        $addFields: {
          service_items: {
            $map: {
              input: "$service_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    service_name: {
                      $cond: {
                        if: {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$service_from_servicemasters",
                                  as: "service",
                                  cond: {
                                    $eq: ["$$service._id", "$$item.service"],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        then: {
                          $arrayElemAt: [
                            "$service_from_servicemasters.service_name",
                            {
                              $indexOfArray: [
                                "$service_from_servicemasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                        else: {
                          $arrayElemAt: [
                            "$service_from_listestmasters.test_name",
                            {
                              $indexOfArray: [
                                "$service_from_listestmasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                      },
                    },
                  },
                ],
              },
            },
          },
        },
      },

      // Project final fields and merge medicine and frequency details dynamically
      {
        $project: {
          _id: 1,
          uhid: 1,
          ipd_no: 1,
          date: 1,
          CreatedByDevice: 1,
          advice: 1,
          complaints: 1,
          createdAt: 1,
          createdBy: 1,
          diagnos: 1,
          follow_up_date: 1,
          follow_up_days: 1,
          medicine: {
            $map: {
              input: "$medicine", // Access the original medicine field
              as: "medicineItem", // Alias for the individual medicine item
              in: {
                $mergeObjects: [
                  "$$medicineItem", // Retain original fields from medicine item
                  {
                    medicine: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$medicine_details",
                            as: "item",
                            cond: {
                              $eq: [
                                "$$item._id",
                                "$$medicineItem.medicine_name",
                              ],
                            },
                          },
                        },
                        0,
                      ],
                    },
                  },
                  {
                    frequency: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$frequency_details",
                            as: "item",
                            cond: {
                              $eq: [
                                "$$item._id",
                                "$$medicineItem.frequency_name",
                              ],
                            },
                          },
                        },
                        0,
                      ],
                    },
                  },
                ],
              },
            },
          },
          patient: {
            name: {
              $concat: [
                "$patient.name_suffix",
                " ",
                "$patient.first_name",
                " ",
                "$patient.last_name",
              ],
            },
            sponsor: "$patient.sponsor.name",
            mobile_no: "$patient.address.mobile",
            dob: "$patient.dob",
          },
          remarks: 1,
          service_items: 1,
          status: 1,
          updatedBy: 1,
          vital: 1,
          __v: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: ipdRequisition,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch IPD Requisition");
  }
};

exports.cancelIPDRequisition = async (req, res) => {
  try {
    const { id } = req.params;
    await IpdRequisitionModel.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Cancel IPD Requisition");
  }
};

exports.deleteIPDRequisition = async (req, res) => {
  try {
    const { id } = req.params;
    await IpdRequisitionModel.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete IPD Requisition");
  }
};

exports.updateIPDRequisition = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const ipdRequisition = await IpdRequisitionModel.findByIdAndUpdate(
      id,
      {
        ...updateData,
        status: "active",
        updatedAt: new Date(),
        updatedByDevice,
      },
      { new: true }
    );
    res.status(200).json({
      success: true,
      data: { ipdRequisition, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated IPD Requisition");
  }
};
