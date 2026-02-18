// const LisTestItem = require("../models/LisTestItemMasterModel");
// const {
//   parseExcelData,
//   findOrCreateSpecimen,
//   findOrCreatecategory
// } = require("../service/BulkImportLisItem");

// exports.createtestitem = async (req, res) => {
//   try {
//     const {
//       name,
//       shortName,
//       lonicCode,
//       code,
//       category,
//       tubeid,
//       storagetype,
//       price,
//       testType,
//       parameters,
//       method,
//       instrument,
//       interpretation,
//       notes,
//       comments,
//       status = "active"
//     } = req.body;

//     const LisItem = await LisTestItem.create({
//       name,
//       shortName,
//       lonicCode,
//       code,
//       category,
//       tubeid,
//       storagetype,
//       price,
//       testType,
//       parameters: parameters || [],
//       method,
//       instrument,
//       interpretation,
//       notes,
//       comments,
//       status
//     });

//     return res.status(200).json({
//       success: true,
//       data: LisItem,
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(400).send(err.message);
//   }
// };

// exports.getlistestitem = async (req, res) => {
//   try {
//     const { name, limit } = req.query;
//     const condition = { status: { $ne: "deleted" } };

//     if (name) {
//       condition["name"] = { $regex: name, $options: "i" };
//     }

//     let query = LisTestItem.find(condition)
//       .populate("category")
//       .populate("tubeid")
//       .sort({ createdAt: -1 });

//     if (limit) {
//       query = query.limit(Number(limit));
//     }

//     const testItem = await query;
//     res.status(200).json({ success: true, data: testItem });
//   } catch (err) {
//     console.log(err);
//     res.status(400).send("Failed to get Lis Item Master List");
//   }
// };

// exports.updatelistestitem = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const data = await LisTestItem.findByIdAndUpdate(
//       id, 
//       { ...req.body },
//       { new: true }
//     ).populate("category").populate("tubeid");

//     res.status(200).json({
//       success: true,
//       data: data
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(400).send(err.message);
//   }
// };

// exports.cancellistestitem = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const data = await LisTestItem.findByIdAndUpdate(
//       id, 
//       { status: "inactive" },
//       { new: true }
//     );
//     res.status(200).json({ 
//       success: true, 
//       data: { _id: id, status: "inactive" } 
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(400).send("Failed to cancel Lis Test Item Master");
//   }
// };

// exports.deletelistestitem = async (req, res) => {
//   try {
//     const { id } = req.params;
//     await LisTestItem.findByIdAndUpdate(
//       id, 
//       { status: "deleted" }
//     );
//     res.status(200).json({ 
//       success: true, 
//       data: { _id: id, status: "deleted" } 
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(400).send("Failed to delete Lis Test Item Master");
//   }
// };

// exports.getlistestitemdropdown = async (req, res) => {
//   try {
//     const data = await LisTestItem.find(
//       { status: "active" },
//       "name shortName code price"
//     ).populate("category", "name");

//     res.status(200).json({ success: true, data });
//   } catch (err) {
//     console.log(err);
//     res.status(400).send("Failed to fetch Test Item Dropdown");
//   }
// };

// exports.bulkImportLisTestItemMaster = async (req, res) => {
//   try {
//     const file = req.file;
//     if (!file) {
//       return res.status(400).json({ message: "Please upload a file!" });
//     }

//     // Parse the Excel file to get the rows
//     const testItems = await parseExcelData(file);
//     const bulkOperations = [];

//     for (const testItem of testItems) {
//       const {
//         name,
//         shortName,
//         lonicCode,
//         code,
//         category_name,
//         tube_type,
//         storagetype,
//         price,
//         testType,
//         method,
//         instrument,
//         interpretation,
//         notes,
//         comments,
//         status = "active",
//         // Parameter fields
//         parameter_name,
//         parameter_unit,
//         parameter_inputType,
//         parameter_defaultResult,
//         parameter_referenceRangeText,
//         parameter_criticalRangeText,
//         parameter_helpText,
//         parameter_groupBy,
//         // Reference range fields
//         ref_gender,
//         ref_age_from,
//         ref_age_to,
//         ref_age_from_in_days,
//         ref_age_to_in_days,
//         ref_range_from,
//         ref_range_to,
//         ref_cric_range_from,
//         ref_cric_range_to
//       } = testItem;

//       // Find or create category and tube type
//       const foundCategory = await findOrCreatecategory(category_name);
//       // You might need a similar function for tube type
//       // const foundTubeType = await findOrCreateTubeType(tube_type);

//       // Build parameters array
//       const parameters = [];
//       if (parameter_name) {
//         const parameter = {
//           name: parameter_name,
//           unit: parameter_unit,
//           inputType: parameter_inputType || 'text',
//           defaultResult: parameter_defaultResult,
//           referenceRangeText: parameter_referenceRangeText,
//           criticalRangeText: parameter_criticalRangeText,
//           helpText: parameter_helpText,
//           groupBy: parameter_groupBy,
//           referenceRanges: []
//         };

//         // Add reference ranges if provided
//         if (ref_gender) {
//           parameter.referenceRanges.push({
//             gender: ref_gender,
//             age_from: ref_age_from,
//             age_to: ref_age_to,
//             age_from_in_days: ref_age_from_in_days,
//             age_to_in_days: ref_age_to_in_days,
//             range_from: ref_range_from,
//             range_to: ref_range_to,
//             cric_range_from: ref_cric_range_from,
//             cric_range_to: ref_cric_range_to
//           });
//         }

//         parameters.push(parameter);
//       }

//       bulkOperations.push({
//         updateOne: {
//           filter: { name }, // Using name as unique identifier
//           update: {
//             name,
//             shortName: shortName || name.substring(0, 20), // Default short name
//             lonicCode: lonicCode || "",
//             code: code || `CODE_${Date.now()}`,
//             category: foundCategory._id,
//             // tubeid: foundTubeType._id, // Uncomment when tube type function is available
//             storagetype: storagetype || "",
//             price: price || 0,
//             testType: testType || "single_parameter",
//             parameters,
//             method: method || "",
//             instrument: instrument || "",
//             interpretation: interpretation || "",
//             notes: notes || "",
//             comments: comments || "",
//             status
//           },
//           upsert: true,
//         },
//       });
//     }

//     // Perform bulk write
//     await LisTestItem.bulkWrite(bulkOperations);
//     res.status(200).json({ message: "Bulk data imported successfully!" });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Failed to import data", error });
//   }
// };




const LabTest = require('../models/LisTestItemMasterModel');
const LabTestCalculator = require('../utils/LabTestCalculator');
const Sponsor = require('../models/SponsorModel');
const LabPriceListMaster = require('../models/LabPriceListMaster');

// @desc    Create a new lab test
// @route   POST /api/lab-tests
// @access  Private
const createLabTest = async (req, res) => {
  try {

    const labTest = new LabTest(req.body);
    const labTestC = await labTest.save();

    // If panelData is provided, handle panel-related logic
    if (labTestC) {
      // Fetch sponsor for price list
      const sponsor = await Sponsor.findOne({ status: "default" });

      if (sponsor) {
        // Create price list entry for the panel
        await LabPriceListMaster.create({
          price_list_name: sponsor._id,
          inputValues: [
            {
              test: labTestC._id,
              "OPD Charge": labTestC.price,
              "Ipd Charge": labTestC.price,
              Description: labTestC.label,
              "Def Disc": 0,
              "NABH Ipd Char": labTestC.price,
              "NABH Opd Char": labTestC.price,
              Dis_App: "Yes",
              Editable: "Yes",
              Status: "Active",
            },
          ],
          createdAt: new Date(),
        });
      }
    }

    // If not a panel, return labTest success response
    return res.status(201).json({
      success: true,
      data: labTest,
      message: 'Lab test created successfully'
    });

  } catch (error) {
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
};


// @desc    Get all lab tests
// @route   GET /api/lab-tests
// @access  Public
const getAllLabTests = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, category, search } = req.query;

    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { test_name: { $regex: search, $options: 'i' } },
        { shortName: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } }
      ];
    }

    const labTests = await LabTest.find(query)
      .populate('category', 'category_name')
      .populate('tubeid', 'name color')
      // .limit(limit * 1)
      // .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await LabTest.countDocuments(query);

    res.json({
      success: true,
      data: labTests,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single lab test
// @route   GET /api/lab-tests/:id
// @access  Public
const getLabTest = async (req, res) => {
  try {
    const labTest = await LabTest.findById(req.params.id)
      .populate('category', 'name description')
      .populate('tubeid', 'name color');

    if (!labTest) {
      return res.status(404).json({
        success: false,
        error: 'Lab test not found'
      });
    }

    res.json({
      success: true,
      data: labTest
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update lab test
// @route   PUT /api/lab-tests/:id
// @access  Private
const updateLabTest = async (req, res) => {
  try {
    const labTest = await LabTest.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('category', 'name description')
      .populate('tubeid', 'name color');

    if (!labTest) {
      return res.status(404).json({
        success: false,
        error: 'Lab test not found'
      });
    }

    res.json({
      success: true,
      data: labTest,
      message: 'Lab test updated successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete lab test
// @route   DELETE /api/lab-tests/:id
// @access  Private
const deleteLabTest = async (req, res) => {
  try {
    const labTest = await LabTest.findById(req.params.id);

    if (!labTest) {
      return res.status(404).json({
        success: false,
        error: 'Lab test not found'
      });
    }

    // Soft delete
    labTest.status = 'deleted';
    await labTest.save();

    res.json({
      success: true,
      message: 'Lab test deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Calculate test results
// @route   POST /api/lab-tests/:id/calculate
// @access  Public
const calculateTestResults = async (req, res) => {
  try {
    const { parameterValues } = req.body;

    const labTest = await LabTest.findById(req.params.id);
    if (!labTest) {
      return res.status(404).json({
        success: false,
        error: 'Lab test not found'
      });
    }

    const results = labTest.calculateResults(parameterValues);
    const displayResults = LabTest.formatResultsForDisplay(results, labTest.parameters);

    res.json({
      success: true,
      data: {
        rawResults: results,
        displayResults: displayResults,
        testName: labTest.name,
        testId: labTest._id
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Calculate single parameter
// @route   POST /api/lab-tests/:id/calculate-parameter
// @access  Public
const calculateParameter = async (req, res) => {
  try {
    const { parameterName, currentValues } = req.body;

    const labTest = await LabTest.findById(req.params.id);
    if (!labTest) {
      return res.status(404).json({
        success: false,
        error: 'Lab test not found'
      });
    }

    const parameter = labTest.parameters.find(p => p.name === parameterName);
    if (!parameter || !parameter.isCalculated) {
      return res.status(400).json({
        success: false,
        error: 'Parameter not found or not calculable'
      });
    }

    const result = LabTestCalculator.calculateParameter(
      parameter.formula,
      labTest.parameters,
      currentValues
    );

    res.json({
      success: true,
      data: {
        parameter: parameter.name,
        label: parameter.label,
        calculatedValue: result,
        unit: parameter.unit
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get tests by category
// @route   GET /api/lab-tests/category/:categoryId
// @access  Public
const getTestsByCategory = async (req, res) => {
  try {
    const tests = await LabTest.find({
      category: req.params.categoryId,
      status: 'active'
    }).populate('category', 'name')
      .select('name shortName price parameters testType');

    res.json({
      success: true,
      data: tests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Validate formula
// @route   POST /api/lab-tests/validate-formula
// @access  Private
const validateFormula = async (req, res) => {
  try {
    const { formula, parameters } = req.body;

    const validation = LabTestCalculator.validateFormulaDependencies(formula, parameters);

    res.json({
      success: true,
      data: validation
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};



// @desc    Test all formulas
// @route   POST /api/lab-tests/test-formulas
// @access  Private
const testFormulas = async (req, res) => {
  try {
    const { parameters, sampleValues = {} } = req.body;

    console.log('=== BACKEND RECEIVED ===');
    console.log('Parameters:', JSON.stringify(parameters, null, 2));
    console.log('SampleValues:', JSON.stringify(sampleValues, null, 2));

    // Validate required fields
    if (!parameters || !Array.isArray(parameters)) {
      return res.status(400).json({
        success: false,
        error: 'Parameters array is required'
      });
    }

    const testResults = LabTestCalculator.testFormulas(parameters, sampleValues);

    console.log('Test results:', JSON.stringify(testResults, null, 2));

    res.json({
      success: testResults.success,
      data: testResults,
      message: testResults.success ? 'All formulas tested successfully' : 'Some formulas failed'
    });
  } catch (error) {
    console.error('Backend error:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};
module.exports = {
  createLabTest,
  getAllLabTests,
  getLabTest,
  updateLabTest,
  deleteLabTest,
  calculateTestResults,
  calculateParameter,
  getTestsByCategory,
  validateFormula,
  testFormulas
};