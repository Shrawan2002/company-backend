const SampleCollection = require("../models/LisSampleCollectionModel");
const investigationBooking = require('../models/lisInvestigationBookingModel');
const InvestigationResult = require('../models/LisResultEntryModel');
const ListestMaster = require('../models/LisTestItemMasterModel');
const opdBilling = require('../models/OpdBillingModel');
const ipdBilling = require('../models/IndoorServiceModel');
const os = require('os');

// exports.createSampleCollection = async (req, res) => {
//   try {
//     console.log("Received Request Body:", req.body);
//     const { uhid, service_items, createdBy, updatedBy, organisation, bill_no } = req.body;
//     if (!service_items || !Array.isArray(service_items)) {
//       return res.status(400).json({ success: false, message: "service_items must be an array" });
//     }
//     let billingCollection = null;
//     let billingModel = null;
//     if (await opdBilling.exists({ bill_no })) {
//       billingCollection = await opdBilling.findOne({ bill_no });
//       billingModel = opdBilling;
//     } else if (await ipdBilling.exists({ bill_no })) {
//       billingCollection = await ipdBilling.findOne({ bill_no });
//       billingModel = ipdBilling;
//     } else if (await investigationBooking.exists({ bill_no })) {
//       billingCollection = await investigationBooking.findOne({ bill_no });
//       billingModel = investigationBooking;
//     }
//     if (!billingCollection) {
//       return res.status(404).json({ success: false, message: "No record found with the provided bill_no" });
//     }
//     // Proceed with the Sample Collection
//     const existingSampleCollection = await SampleCollection.findOne({ bill_no });
//     let savedSampleCollection;
//     const deviceName = os.hostname();  

//     if (existingSampleCollection) {
//       // If an existing collection is found, update it by adding new service_items
//       savedSampleCollection = await SampleCollection.findOneAndUpdate(
//         { bill_no },
//         { $addToSet: { service_items: { $each: service_items } } }, // Use $addToSet to avoid duplicates in service_items
//         { new: true } // Return the updated document
//       );
//     } else {
//       // If no existing collection is found, create a new one
//       const newSampleCollection = new SampleCollection({
//         ...req.body,  // Keep other fields from the request
//         CreatedByDevice: deviceName,  // Add device name for creation
//         updatedByDevice: deviceName, // Add device name for updates (in case you want to track both)
//       });
//       savedSampleCollection = await newSampleCollection.save();
//     }

//     // Update the relevant collection (opdBilling, ipdBilling, or investigationBooking) for each service item
// // Update the relevant collection (opdBilling, ipdBilling, or investigationBooking) for each service item
// const updatedBookingPromises = service_items.map(async (item) => {
//   const updatePromises = [];

//   // Update service_items in the opdBilling, ipdBilling, and investigationBooking collections
//   if (billingModel === opdBilling || billingModel === ipdBilling ) {
//     // Update the service item with sample_collected flag set to true
//     const updateServiceItem = billingModel.findOneAndUpdate(
//       { bill_no: bill_no, "service_items.service": item.service },
//       { $set: { "service_items.$.isSampleCollected": true } },
//       { new: true }
//     );
//     updatePromises.push(updateServiceItem);
//   }

//   // If the billingModel is investigationBooking, also perform an update in that collection
//   if (billingModel === investigationBooking) {
//     const updateServiceItemInvestigation = investigationBooking.findOneAndUpdate(
//       { bill_no: bill_no, "service_items.service": item.service },
//       { $set: { "service_items.$.sample_collected": true}},
//       { new: true }
//     );
//     updatePromises.push(updateServiceItemInvestigation);
//   }
//   await Promise.all(updatePromises);
// });
// // Execute all promises and wait for all updates
// await Promise.all(updatedBookingPromises);
//     res.status(201).json({ success: true, data: savedSampleCollection });
//   } catch (error) {
//     console.error("Error creating sample collection:", error);
//     res.status(500).json({ success: false, error: "Failed to create sample collection" });
//   }
// };


exports.createSampleCollection = async (req, res) => {
  try {
    console.log("Received Request Body:", req.body);
    const { uhid, service_items, createdBy, updatedBy, organisation, bill_no } = req.body;

    if (!service_items || !Array.isArray(service_items)) {
      return res.status(400).json({ success: false, message: "service_items must be an array" });
    }

    let billingCollection = null;
    let billingModel = null;

    if (await opdBilling.exists({ bill_no })) {
      billingCollection = await opdBilling.findOne({ bill_no });
      billingModel = opdBilling;
    } else if (await ipdBilling.exists({ bill_no })) {
      billingCollection = await ipdBilling.findOne({ bill_no });
      billingModel = ipdBilling;
    } else if (await investigationBooking.exists({ bill_no })) {
      billingCollection = await investigationBooking.findOne({ bill_no });
      billingModel = investigationBooking;
    }

    if (!billingCollection) {
      return res.status(404).json({ success: false, message: "No record found with the provided bill_no" });
    }

    // Proceed with the Sample Collection
    const existingSampleCollection = await SampleCollection.findOne({ bill_no });
    let savedSampleCollection;
    const deviceName = os.hostname();

    if (existingSampleCollection) {
      // If an existing collection is found, update it by adding new service_items
      savedSampleCollection = await SampleCollection.findOneAndUpdate(
        { bill_no },
        { $addToSet: { service_items: { $each: service_items } } },
        { new: true }
      );
    } else {
      // If no existing collection is found, create a new one
      const newSampleCollection = new SampleCollection({
        ...req.body,
        CreatedByDevice: deviceName,
        updatedByDevice: deviceName,
      });
      savedSampleCollection = await newSampleCollection.save();
    }

    // Update the relevant collection for each service item
    const updatedBookingPromises = service_items.map(async (item) => {
      const updatePromises = [];

      if (billingModel === opdBilling || billingModel === ipdBilling) {
        const updateServiceItem = billingModel.findOneAndUpdate(
          { bill_no: bill_no, "service_items.service": item.service },
          { $set: { "service_items.$.isSampleCollected": true } },
          { new: true }
        );
        updatePromises.push(updateServiceItem);
      }

      if (billingModel === investigationBooking) {
        const updateServiceItemInvestigation = investigationBooking.findOneAndUpdate(
          { bill_no: bill_no, "service_items.service": item.service },
          { $set: { "service_items.$.sample_collected": true } },
          { new: true }
        );
        updatePromises.push(updateServiceItemInvestigation);
      }

      await Promise.all(updatePromises);
    });

    // Execute all promises and wait for all updates
    await Promise.all(updatedBookingPromises);

    // ✅ INITIALIZE RESULT ENTRY HERE
    await initializeResultEntry(billingCollection, service_items);

    res.status(201).json({
      success: true,
      data: savedSampleCollection,
      message: "Sample collection completed and result entry initialized"
    });

  } catch (error) {
    console.error("Error creating sample collection:", error);
    res.status(500).json({ success: false, error: "Failed to create sample collection" });
  }
};

// Helper function to initialize result entry
const initializeResultEntry = async (booking, serviceItems) => {
  try {
    // Check if result entry already exists for this booking
    const existingResultEntry = await InvestigationResult.findOne({
      booking: booking._id
    });

    if (existingResultEntry) {
      console.log('Result entry already exists for booking:', booking._id);
      return existingResultEntry;
    }

    // Get test master data for all services
    const testMasters = await ListestMaster.find({
      _id: { $in: serviceItems.map(item => item.service) }
    }).populate('parameters');

    // Create result entry structure
    const resultEntryData = {
      booking: booking._id,
      barcode_no: booking.barcode_no,
      uhid: booking.uhid,
      ipd_no: booking.ipd_no,
      patient_name: booking.patient_name,
      age: booking.age,
      age_in_days: booking.age_in_days,
      gender: booking.gender,
      doctor: booking.doctor,
      service_results: []
    };

    // Initialize service results for each collected sample
    for (const item of serviceItems) {
      const testMaster = testMasters.find(tm => tm._id.toString() === item.service.toString());

      if (testMaster) {
        const serviceResult = {
          service: item.service,
          results: [],
          status: 'pending',
          technician: null,
          testedAt: null,
          verifiedBy: null,
          verifiedAt: null
        };

        // Initialize parameters for this test
        testMaster.parameters.forEach(param => {
          if (param.isVisible) {
            serviceResult.results.push({
              parameter: param._id,
              value: param.defaultResult || '',
              textValue: param.inputType === 'text' ? (param.defaultResult || '') : '',
              numericValue: param.inputType === 'numeric' ? (parseFloat(param.defaultResult) || null) : null,
              unit: param.unit,
              status: 'normal',
              referenceRange: param.referenceRangeText,
              remarks: ''
            });
          }
        });

        resultEntryData.service_results.push(serviceResult);
      }
    }

    // Create the result entry
    const newResultEntry = new InvestigationResult(resultEntryData);
    const savedResultEntry = await newResultEntry.save();

    console.log('Result entry initialized successfully for booking:', booking._id);
    return savedResultEntry;

  } catch (error) {
    console.error('Error initializing result entry:', error);
    throw error;
  }
};


exports.getAllSampleCollection = async (req, res) => {
  try {
    const data = await SampleCollection.aggregate([
      {
        $match: {
          "service_items.result": false,
        }
      },
      {
        $project: {
          _id: 1,
          uhid: 1,
          ipd_no: 1,
          bill_no: 1,
          service_items: {
            $filter: {
              input: "$service_items",
              as: "serviceItem",
              cond: { $eq: ["$$serviceItem.result", false] }
            }
          },
          createdBy: 1,
          date: 1,
          doctor: 1,
          gender: 1,
          age: 1,
          mobile_no: 1,
          organisation: 1,
          patient_name: 1
        }
      }
    ]);
    if (data.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No data available as all service_items.result are true.",
      });
    }
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
