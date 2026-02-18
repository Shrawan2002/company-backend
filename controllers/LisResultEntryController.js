const InvestigationResult = require('../models/LisResultEntryModel');
const InvestigationBooking = require('../models/lisInvestigationBookingModel');
const ListestMaster = require('../models/LisTestItemMasterModel');
const LabTestCalculator = require('../utils/LabTestCalculator');
const mongoose = require('mongoose');

class ResultEntryController {

  // Get pending tests for result entry - Service Level
  async getTestsByStatus(req, res) {
    try {
      const { page = 1, limit = 20, search = '', status = '' } = req.query;

      // ✅ Dynamic status filter based on frontend tab
      let statusFilter = { $in: ["pending", "testing"] }; // Default for tab 0 and 1

      switch (status) {
        case 'pending':
          statusFilter = { $in: ["pending"] };
          break;
        case 'testing':
          statusFilter = { $in: ["testing"] };
          break;
        case 'completed':
          statusFilter = { $in: ["completed"] };
          break;
        case 'verified':
          statusFilter = { $in: ["verified", "released"] };
          break;
        default:
          // For "all" or no filter, show all statuses
          statusFilter = { $in: ["pending", "testing", "completed", "verified", "released"] };
      }

      const pendingResults = await InvestigationResult.aggregate([
        {
          $match: {
            $or: [
              { barcode_no: { $regex: search, $options: 'i' } },
              { patient_name: { $regex: search, $options: 'i' } },
              { uhid: { $regex: search, $options: 'i' } }
            ]
          }
        },
        {
          $unwind: "$service_results"
        },
        {
          $match: {
            "service_results.status": statusFilter // ✅ Use dynamic filter
          }
        },
        {
          $lookup: {
            from: "listestmasters",
            localField: "service_results.service",
            foreignField: "_id",
            as: "service_details"
          }
        },
        {
          $lookup: {
            from: "doctors",
            localField: "doctor",
            foreignField: "_id",
            as: "doctor_info"
          }
        },
        {
          $project: {
            barcode_no: 1,
            patient_name: 1,
            uhid: 1,
            age: 1,
            gender: 1,
            createdAt: 1,
            "service_results": 1,
            "doctor": { $arrayElemAt: ["$doctor_info", 0] },
            "service_details": { $arrayElemAt: ["$service_details", 0] }
          }
        },
        {
          $sort: { createdAt: -1 }
        },
        {
          $skip: (page - 1) * limit
        },
        {
          $limit: limit * 1
        }
      ]);

      // ✅ Get total count for pagination
      const totalCount = await InvestigationResult.aggregate([
        {
          $match: {
            $or: [
              { barcode_no: { $regex: search, $options: 'i' } },
              { patient_name: { $regex: search, $options: 'i' } },
              { uhid: { $regex: search, $options: 'i' } }
            ]
          }
        },
        {
          $unwind: "$service_results"
        },
        {
          $match: {
            "service_results.status": statusFilter
          }
        },
        {
          $count: "total"
        }
      ]);

      res.json({
        success: true,
        data: pendingResults,
        page: parseInt(page),
        total: totalCount[0]?.total || 0
      });

    } catch (error) {
      console.error('Error in getPendingTests:', error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }



  // controllers/resultEntryController.js
  async calculateDerivedResults(req, res) {
    try {
      const { resultId, serviceId } = req.params;

      // Get the result entry
      const resultEntry = await InvestigationResult.findById(resultId);
      if (!resultEntry) {
        return res.status(404).json({
          success: false,
          message: 'Result entry not found'
        });
      }

      // Find the specific service result
      const serviceResult = resultEntry.service_results.id(serviceId);
      if (!serviceResult) {
        return res.status(404).json({
          success: false,
          message: 'Service result not found'
        });
      }

      // Get the test master with parameters
      const testMaster = await ListestMaster.findById(serviceResult.service)
        .populate('parameters');

      if (!testMaster) {
        return res.status(404).json({
          success: false,
          message: 'Test master not found'
        });
      }

      // Create a map of current values for calculation
      const valueMap = {};
      serviceResult.results.forEach(result => {
        const param = testMaster.parameters.find(p =>
          p._id.toString() === result.parameter.toString()
        );
        if (param && result.numericValue !== null) {
          valueMap[param.name] = result.numericValue;
        }
      });

      // Calculate derived parameters
      const calculatedParameters = testMaster.parameters.filter(p => p.isCalculated);

      for (const calcParam of calculatedParameters) {
        if (calcParam.formula) {
          try {
            // Use your LabTestCalculator
            const calculatedValue = LabTestCalculator.calculateParameter(
              calcParam.formula,
              testMaster.parameters,
              valueMap
            );

            // Find or create the result entry for this calculated parameter
            let existingResult = serviceResult.results.find(r =>
              r.parameter.toString() === calcParam._id.toString()
            );

            if (existingResult) {
              // Update existing result
              existingResult.value = calculatedValue.toString();
              existingResult.numericValue = calculatedValue;
              existingResult.unit = calcParam.unit;
            } else {
              // Create new result entry
              serviceResult.results.push({
                parameter: calcParam._id,
                value: calculatedValue.toString(),
                numericValue: calculatedValue,
                unit: calcParam.unit,
                status: 'normal',
                referenceRange: calcParam.referenceRangeText,
                verified: false
              });
            }
          } catch (calcError) {
            console.error(`Calculation failed for ${calcParam.label}:`, calcError);
            // Don't fail the whole request for one calculation error
          }
        }
      }

      // Save the updated results
      await resultEntry.save();

      // Return the updated result entry
      const updatedResult = await InvestigationResult.findById(resultId)
        .populate('service_results.service')
        .populate('doctor');

      res.json({
        success: true,
        data: updatedResult,
        message: 'Calculated parameters updated successfully'
      });

    } catch (error) {
      console.error('Error in calculateDerivedResults:', error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Simplified version - controllers/resultEntryController.js
  async getResultById(req, res) {
    try {
      const { id } = req.params;

      const resultEntry = await InvestigationResult.findById(id)
        .populate('booking')
        .populate('doctor')
        .populate('service_results.service')
        .populate('service_results.technician')
        .populate('service_results.verifiedBy')
        .populate('releasedBy')
        .lean();

      if (!resultEntry) {
        return res.status(404).json({
          success: false,
          message: 'Result entry not found'
        });
      }

      // ✅ SIMPLE: Just populate the test master for service names and basic info
      // The results already contain all necessary parameter data
      for (let serviceResult of resultEntry.service_results) {
        if (serviceResult.service) {
          const testMaster = await ListestMaster.findById(serviceResult.service).lean();
          if (testMaster) {
            serviceResult.service = testMaster;
          }
        }
      }

      res.json({
        success: true,
        data: resultEntry
      });

    } catch (error) {
      console.error('Error in getResultById:', error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Initialize result entry for a booking
  async initializeResultEntry(req, res) {
    try {
      const { bookingId } = req.params;

      const booking = await InvestigationBooking.findById(bookingId)
        .populate('service_items.service');

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      // Check if result entry already exists
      let resultEntry = await InvestigationResult.findOne({ booking: bookingId });

      if (!resultEntry) {
        resultEntry = new InvestigationResult({
          booking: bookingId,
          barcode_no: booking.barcode_no,
          uhid: booking.uhid,
          ipd_no: booking.ipd_no,
          patient_name: booking.patient_name,
          age: booking.age,
          gender: booking.gender,
          doctor: booking.doctor,
          service_results: []
        });

        // Initialize service results
        for (const item of booking.service_items) {
          const testMaster = await ListestMaster.findById(item.service);
          if (testMaster) {
            const serviceResult = {
              service: item.service,
              results: [],
              status: 'pending'
            };

            // Initialize parameters
            testMaster.parameters.forEach(param => {
              if (param.isVisible) {
                serviceResult.results.push({
                  parameter: param._id,
                  value: param.defaultResult || '',
                  numericValue: null,
                  unit: param.unit,
                  status: 'normal'
                });
              }
            });

            resultEntry.service_results.push(serviceResult);
          }
        }

        await resultEntry.save();
      }

      const populatedResult = await InvestigationResult.findById(resultEntry._id)
        .populate('service_results.service')
        .populate('service_results.results.parameter')
        .populate('doctor');

      res.json({
        success: true,
        data: populatedResult
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Update test result
  async updateTestResult(req, res) {
    try {
      const { resultId, serviceId } = req.params;
      const { results, status, technician, instrument, method } = req.body;

      const resultEntry = await InvestigationResult.findById(resultId);
      if (!resultEntry) {
        return res.status(404).json({
          success: false,
          message: 'Result entry not found'
        });
      }

      const serviceResult = resultEntry.service_results.id(serviceId);
      if (!serviceResult) {
        return res.status(404).json({
          success: false,
          message: 'Service not found in this booking'
        });
      }

      // Update individual results
      if (results && Array.isArray(results)) {
        results.forEach(newResult => {
          const existingResult = serviceResult.results.id(newResult._id);
          if (existingResult) {
            existingResult.value = newResult.value;
            existingResult.textValue = newResult.textValue;
            existingResult.numericValue = newResult.numericValue;
            existingResult.unit = newResult.unit;
            existingResult.remarks = newResult.remarks;
            existingResult.status = newResult.status;
            existingResult.referenceRange = newResult.referenceRange;


          }
        });
      }

      // Update service result metadata
      if (status) serviceResult.status = status;
      if (technician) serviceResult.technician = technician;
      if (instrument) serviceResult.instrument = instrument;
      if (method) serviceResult.method = method;

      if (status === 'completed' || status === 'testing') {
        serviceResult.testedAt = new Date();
      }

      await resultEntry.save();

      // ✅ Get updated result with populated data
      const updatedResult = await InvestigationResult.findById(resultId)
        .populate('service_results.service')
        .populate('service_results.results.parameter')
        .populate('service_results.technician');

      // ✅ FIXED: Send success: true
      res.json({
        success: true, // ✅ This was the main issue!
        data: updatedResult
      });

    } catch (error) {
      console.error('Error in updateTestResult:', error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Verify results
  // Verify results - FIXED VERSION
  async verifyResults(req, res) {
    try {
      const { resultId, serviceId } = req.params;
      const { verifiedBy } = req.body;

      const resultEntry = await InvestigationResult.findById(resultId);
      if (!resultEntry) {
        return res.status(404).json({
          success: false,
          message: 'Result entry not found'
        });
      }

      const serviceResult = resultEntry.service_results.id(serviceId);
      if (!serviceResult) {
        return res.status(404).json({
          success: false,
          message: 'Service result not found'
        });
      }

      // ✅ PRESERVE existing data and only update verification fields
      serviceResult.verified = true;
      serviceResult.verifiedBy = new mongoose.Types.ObjectId(verifiedBy);
      serviceResult.verifiedAt = new Date();
      serviceResult.status = 'verified';

      // ✅ Keep all existing results, technician, instrument, method data intact
      // Don't overwrite these fields

      await resultEntry.save();

      // ✅ Return populated data to maintain consistency
      const updatedResult = await InvestigationResult.findById(resultId)
        .populate('service_results.service')
        .populate('service_results.results.parameter')
        .populate('service_results.technician')
        .populate('service_results.verifiedBy');

      res.json({
        success: true,
        data: updatedResult
      });
    } catch (error) {
      console.error('Error in verifyResults:', error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Release results
  async releaseResults(req, res) {
    try {
      const { resultId } = req.params;
      const { releasedBy } = req.body;

      const resultEntry = await InvestigationResult.findById(resultId);

      resultEntry.releasedBy = releasedBy;
      resultEntry.releasedAt = new Date();
      resultEntry.overall_status = 'released';

      // Mark all services as released
      resultEntry.service_results.forEach(service => {
        service.status = 'released';
      });

      await resultEntry.save();

      res.json({
        success: true,
        data: resultEntry
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get result by barcode
  async getResultByBarcode(req, res) {
    try {
      const { barcode } = req.params;

      const result = await InvestigationResult.findOne({ barcode_no: barcode })
        .populate('service_results.service')
        .populate('service_results.results.parameter')
        .populate('doctor')
        .populate('service_results.technician')
        .populate('service_results.verifiedBy')
        .populate('releasedBy');

      if (!result) {
        return res.status(404).json({
          success: false,
          message: 'Result not found'
        });
      }

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }




  // In LisResultEntryController.js - Add this method
  async calculateOnFrontend(req, res) {
    try {
      const { formula, values } = req.body;

      const result = LabTestCalculator.calculateParameter(
        formula,
        Object.keys(values).map(name => ({ name })),
        values
      );

      res.json({
        success: true,
        result: result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new ResultEntryController();