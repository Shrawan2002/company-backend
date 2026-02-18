const TestPanel = require("../models/LisTestMasterModel");
const LabPriceListMaster = require("../models/LabPriceListMaster");
const Sponsor = require("../models/SponsorModel");

// Helper function to validate panel parameters
const checkPanelParameters = (parameters = []) => {
  const testItemIds = new Set();

  parameters.forEach((param, index) => {
    if (!param.test_item) {
      throw new Error(`Parameter at index ${index} is missing test_item`);
    }

    if (testItemIds.has(param.test_item.toString())) {
      throw new Error(`Duplicate test_item found: ${param.test_item}`);
    }

    testItemIds.add(param.test_item.toString());
  });
};

// Helper function to validate panel calculations
const checkPanelCalculations = (calculations = []) => {
  const calculationNames = new Set();

  calculations.forEach((calc, index) => {
    if (!calc.name) {
      throw new Error(`Calculation at index ${index} is missing name`);
    }

    if (!calc.formula) {
      throw new Error(`Calculation at index ${index} is missing formula`);
    }

    if (calculationNames.has(calc.name)) {
      throw new Error(`Duplicate calculation name found: ${calc.name}`);
    }

    calculationNames.add(calc.name);
  });
};

// Create Test Panel
exports.createTestPanel = async (req, res) => {
  try {
    const {
      panel_name,
      panel_code,
      description,
      editorContent,
      main_group,
      sub_group,
      price,
      min_price,
      max_price,
      parameters,
      panel_calculations,
      is_custom_panel,
      allow_individual_booking,
      display_order,
      sample_type,
      sample_volume,
      storage_instructions,
      special_instructions,
      turnaround_time,
      urgent_turnaround_time,
      type,
      created_by
    } = req.body;

    // Validate parameters and calculations
    if (parameters && parameters.length > 0) {
      checkPanelParameters(parameters);
    }

    if (panel_calculations && panel_calculations.length > 0) {
      checkPanelCalculations(panel_calculations);
    }

    // Create the test panel
    const panelData = await TestPanel.create({
      panel_name,
      panel_code,
      description,
      editorContent,
      main_group,
      sub_group,
      price,
      min_price,
      max_price,
      parameters: parameters || [],
      panel_calculations: panel_calculations || [],
      is_custom_panel: is_custom_panel || false,
      allow_individual_booking: allow_individual_booking || false,
      display_order: display_order || 0,
      sample_type,
      sample_volume,
      storage_instructions,
      special_instructions,
      turnaround_time,
      urgent_turnaround_time,
      type: type || "LAB",
      status: "active",
      created_by,
      updated_by: created_by
    });

    if (panelData) {
      // Fetch sponsor for price list
      const sponsor = await Sponsor.findOne({ status: "default" });

      if (sponsor) {
        // Create price list entry for the panel
        await LabPriceListMaster.create({
          price_list_name: sponsor._id,
          inputValues: [
            {
              test: panelData._id,
              "OPD Charge": price,
              "Ipd Charge": price,
              Description: panel_name,
              "Def Disc": 0,
              Dis_App: "Yes",
              Editable: "Yes",
              Status: "Active",
              is_panel: true // Flag to indicate this is a panel
            },
          ],
          createdAt: new Date(),
        });

        return res.status(200).json({
          success: true,
          data: panelData,
          message: "Test panel created successfully"
        });
      } else {
        return res.status(404).json({
          success: false,
          message: "No default sponsor found."
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        message: "Failed to create test panel."
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Failed to create test panel",
      error: err.message
    });
  }
};

// Get Test Panels List
exports.getTestPanelsList = async (req, res) => {
  try {
    const { panel_name, main_group, sub_group, type, status, is_custom_panel, page, limit } = req.query;

    const condition = { status: { $ne: "archived" } };

    // Build search conditions
    if (panel_name) {
      condition.panel_name = { $regex: panel_name, $options: "i" };
    }
    if (main_group) {
      condition.main_group = main_group;
    }
    if (sub_group) {
      condition.sub_group = sub_group;
    }
    if (type) {
      condition.type = type;
    }
    if (status) {
      condition.status = status;
    }
    if (is_custom_panel !== undefined) {
      condition.is_custom_panel = is_custom_panel === 'true';
    }

    let skip;
    if (page && limit) {
      skip = (page - 1) * limit;
    }

    // Query with population
    let query = TestPanel.find(condition)
      .skip(skip)
      .limit(Number(limit))
      .sort({ display_order: 1, panel_name: 1 })
      .populate("main_group")
      .populate("sub_group")
      .populate("parameters.test_item")
      .populate("created_by", "name email")
      .populate("updated_by", "name email");

    const panels = await query;
    const totalCount = await TestPanel.countDocuments(condition);

    res.status(200).json({
      success: true,
      data: panels,
      pagination: {
        currentPage: Number(page) || 1,
        totalPages: Math.ceil(totalCount / (Number(limit) || 10)),
        totalCount: totalCount,
        limit: Number(limit) || 10,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Failed to get test panels list",
      error: err.message
    });
  }
};

// Get Test Panel by ID
exports.getTestPanelById = async (req, res) => {
  try {
    const { id } = req.params;

    const panel = await TestPanel.findById(id)
      .populate("main_group")
      .populate("sub_group")
      .populate("parameters.test_item")
      .populate("created_by", "name email")
      .populate("updated_by", "name email");

    if (!panel) {
      return res.status(404).json({
        success: false,
        message: "Test panel not found"
      });
    }

    // Get parameter summary
    const parameterSummary = panel.getParameterSummary();

    res.status(200).json({
      success: true,
      data: {
        ...panel.toJSON(),
        parameterSummary
      }
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Failed to get test panel",
      error: err.message
    });
  }
};

// Update Test Panel
exports.updateTestPanel = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      panel_name,
      panel_code,
      description,
      editorContent,
      main_group,
      sub_group,
      price,
      min_price,
      max_price,
      parameters,
      panel_calculations,
      is_custom_panel,
      allow_individual_booking,
      display_order,
      sample_type,
      sample_volume,
      storage_instructions,
      special_instructions,
      turnaround_time,
      urgent_turnaround_time,
      type,
      status,
      updated_by
    } = req.body;

    // Validate parameters and calculations
    if (parameters && parameters.length > 0) {
      checkPanelParameters(parameters);
    }

    if (panel_calculations && panel_calculations.length > 0) {
      checkPanelCalculations(panel_calculations);
    }

    const updateData = {
      panel_name,
      panel_code,
      description,
      editorContent,
      main_group,
      sub_group,
      price,
      min_price,
      max_price,
      parameters: parameters || [],
      panel_calculations: panel_calculations || [],
      is_custom_panel,
      allow_individual_booking,
      display_order,
      sample_type,
      sample_volume,
      storage_instructions,
      special_instructions,
      turnaround_time,
      urgent_turnaround_time,
      type,
      status,
      updated_by,
      updatedAt: new Date()
    };

    // Remove undefined fields
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    const updatedPanel = await TestPanel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate("main_group")
      .populate("sub_group")
      .populate("parameters.test_item")
      .populate("updated_by", "name email");

    if (!updatedPanel) {
      return res.status(404).json({
        success: false,
        message: "Test panel not found"
      });
    }

    res.status(200).json({
      success: true,
      data: updatedPanel,
      message: "Test panel updated successfully"
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Failed to update test panel",
      error: err.message
    });
  }
};

// Delete Test Panel (Soft Delete)
exports.deleteTestPanel = async (req, res) => {
  try {
    const { id } = req.params;
    const { updated_by } = req.body;

    const updatedPanel = await TestPanel.findByIdAndUpdate(
      id,
      {
        status: "inactive",
        updated_by,
        updatedAt: new Date()
      },
      { new: true }
    );

    if (!updatedPanel) {
      return res.status(404).json({
        success: false,
        message: "Test panel not found"
      });
    }

    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
      message: "Test panel deleted successfully"
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Failed to delete test panel",
      error: err.message
    });
  }
};

// Archive Test Panel
exports.archiveTestPanel = async (req, res) => {
  try {
    const { id } = req.params;
    const { updated_by } = req.body;

    const updatedPanel = await TestPanel.findByIdAndUpdate(
      id,
      {
        status: "archived",
        updated_by,
        updatedAt: new Date()
      },
      { new: true }
    );

    if (!updatedPanel) {
      return res.status(404).json({
        success: false,
        message: "Test panel not found"
      });
    }

    res.status(200).json({
      success: true,
      data: { _id: id, status: "archived" },
      message: "Test panel archived successfully"
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Failed to archive test panel",
      error: err.message
    });
  }
};

// Get Test Panel Dropdown
exports.getTestPanelDropdown = async (req, res) => {
  try {
    const { is_custom_panel, type } = req.query;

    const condition = { status: "active" };

    if (is_custom_panel !== undefined) {
      condition.is_custom_panel = is_custom_panel === 'true';
    }

    if (type) {
      condition.type = type;
    }

    const panels = await TestPanel.find(condition, "panel_name panel_code price type is_custom_panel")
      .sort({ panel_name: 1 });

    res.status(200).json({
      success: true,
      data: panels
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Failed to fetch test panel dropdown",
      error: err.message
    });
  }
};

// Calculate Panel Results
exports.calculatePanelResults = async (req, res) => {
  try {
    const { id } = req.params;
    const { inputValues } = req.body;

    const panel = await TestPanel.findById(id)
      .populate("parameters.test_item");

    if (!panel) {
      return res.status(404).json({
        success: false,
        message: "Test panel not found"
      });
    }

    const results = panel.calculatePanelResults(inputValues);

    res.status(200).json({
      success: true,
      data: results,
      message: "Panel results calculated successfully"
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Failed to calculate panel results",
      error: err.message
    });
  }
};

// Get Active Panels by Group
exports.getActivePanelsByGroup = async (req, res) => {
  try {
    const { main_group, sub_group } = req.query;

    let panels;
    if (sub_group) {
      panels = await TestPanel.findPanelsByGroup(main_group, sub_group);
    } else {
      panels = await TestPanel.findPanelsByGroup(main_group);
    }

    res.status(200).json({
      success: true,
      data: panels
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Failed to get panels by group",
      error: err.message
    });
  }
};

// Get All Active Panels
exports.getAllActivePanels = async (req, res) => {
  try {
    const panels = await TestPanel.findActivePanels();

    res.status(200).json({
      success: true,
      data: panels
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Failed to get active panels",
      error: err.message
    });
  }
};

// Duplicate Test Panel
exports.duplicateTestPanel = async (req, res) => {
  try {
    const { id } = req.params;
    const { new_panel_name, created_by } = req.body;

    const originalPanel = await TestPanel.findById(id);

    if (!originalPanel) {
      return res.status(404).json({
        success: false,
        message: "Test panel not found"
      });
    }

    // Create new panel code
    const newPanelCode = `${originalPanel.panel_code}_COPY_${Date.now()}`;

    const duplicatedPanel = await TestPanel.create({
      ...originalPanel.toObject(),
      _id: undefined, // Let MongoDB generate new ID
      panel_name: new_panel_name || `${originalPanel.panel_name} (Copy)`,
      panel_code: newPanelCode,
      parameters: originalPanel.parameters.map(param => ({
        ...param.toObject(),
        _id: undefined // Generate new IDs for parameters
      })),
      panel_calculations: originalPanel.panel_calculations.map(calc => ({
        ...calc.toObject(),
        _id: undefined // Generate new IDs for calculations
      })),
      is_custom_panel: true, // Duplicated panels are always custom
      created_by,
      updated_by: created_by,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    res.status(200).json({
      success: true,
      data: duplicatedPanel,
      message: "Test panel duplicated successfully"
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Failed to duplicate test panel",
      error: err.message
    });
  }
};