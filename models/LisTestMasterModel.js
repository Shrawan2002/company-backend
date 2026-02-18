const mongoose = require("mongoose");

const PanelParameterSchema = new mongoose.Schema(
  {
    test_item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "listestmaster",
      required: true,
    },
    display_order: { type: Number, default: 0 },
    is_required: { type: Boolean, default: false },
    default_value: { type: String },
    calculation_formula: { type: String }, // Override formula for this panel
    display_name: { type: String }, // Custom display name for this panel
    reference_ranges: [{
      gender: { type: String, enum: ['male', 'female', 'other', 'all'], default: 'all' },
      age_from: Number,
      age_to: Number,
      range_from: Number,
      range_to: Number
    }]
  },
  { _id: true }
);

const PanelCalculationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    formula: { type: String, required: true },
    depends_on: [{ type: String }], // Parameter names this calculation depends on
    result_unit: { type: String },
    decimal_places: { type: Number, default: 2 }
  },
  { _id: true }
);

const ListestPanelSchema = new mongoose.Schema({
  panel_name: {
    type: String,
    required: true,
    trim: true
  },
  panel_code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  description: String,
  editorContent: String,
  
  // Grouping
  main_group: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "MainGroup",
  },
  sub_group: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Testsubgroup",
  },
  
  // Pricing
  price: {
    type: Number,
    required: true,
    min: 0
  },
  min_price: Number,
  max_price: Number,
  
  // Panel Configuration
  parameters: [PanelParameterSchema],
  panel_calculations: [PanelCalculationSchema],
  
  // Panel Settings
  is_custom_panel: { type: Boolean, default: false },
  allow_individual_booking: { type: Boolean, default: false },
  display_order: { type: Number, default: 0 },
  
  // Sample Requirements
  sample_type: String,
  sample_volume: String,
  storage_instructions: String,
  special_instructions: String,
  
  // Turnaround Time
  turnaround_time: String,
  urgent_turnaround_time: String,
  
  type: {
    type: String,
    enum: ["LAB", "RADIOLOGY", "OTHER"],
    default: "LAB"
  },
  
  status: {
    type: String,
    enum: ["active", "inactive", "archived"],
    default: "active"
  },
  
  // Metadata
  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  updated_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }
}, {
  timestamps: true
});

// Indexes for better performance
ListestPanelSchema.index({ panel_code: 1 });
ListestPanelSchema.index({ main_group: 1 });
ListestPanelSchema.index({ sub_group: 1 });
ListestPanelSchema.index({ status: 1 });

// Instance Methods
ListestPanelSchema.methods.calculatePanelResults = function(inputValues) {
  const results = {};
  const allParameters = [];
  
  // Collect all parameters from individual tests
  this.parameters.forEach(panelParam => {
    if (panelParam.test_item.parameters) {
      panelParam.test_item.parameters.forEach(param => {
        const paramWithPanelConfig = {
          ...param.toObject(),
          display_name: panelParam.display_name || param.label,
          is_required: panelParam.is_required,
          display_order: panelParam.display_order
        };
        allParameters.push(paramWithPanelConfig);
      });
    }
  });
  
  // Add panel-level calculations
  this.panel_calculations.forEach(calc => {
    allParameters.push({
      name: calc.name,
      label: calc.name,
      formula: calc.formula,
      isCalculated: true,
      dependsOn: calc.depends_on,
      unit: calc.result_unit,
      decimalPlaces: calc.decimal_places,
      isPanelCalculation: true
    });
  });
  
  // Calculate results using your existing LabTestCalculator
  return LabTestCalculator.calculateResults(allParameters, inputValues);
};

ListestPanelSchema.methods.getParameterSummary = function() {
  const summary = {
    total_parameters: 0,
    required_parameters: 0,
    calculated_parameters: 0,
    tests_included: []
  };
  
  this.parameters.forEach(panelParam => {
    const testItem = panelParam.test_item;
    summary.tests_included.push({
      test_name: testItem.name,
      test_id: testItem._id,
      parameters_count: testItem.parameters ? testItem.parameters.length : 0,
      is_required: panelParam.is_required
    });
    
    if (testItem.parameters) {
      summary.total_parameters += testItem.parameters.length;
      testItem.parameters.forEach(param => {
        if (param.isCalculated) summary.calculated_parameters++;
      });
    }
    
    if (panelParam.is_required) summary.required_parameters++;
  });
  
  summary.total_parameters += this.panel_calculations.length;
  summary.calculated_parameters += this.panel_calculations.length;
  
  return summary;
};

// Static Methods
ListestPanelSchema.statics.findActivePanels = function() {
  return this.find({ status: "active" })
    .populate("main_group")
    .populate("sub_group")
    .populate("parameters.test_item")
    .sort({ display_order: 1, panel_name: 1 });
};

ListestPanelSchema.statics.findPanelsByGroup = function(mainGroupId, subGroupId = null) {
  const query = { 
    status: "active", 
    main_group: mainGroupId 
  };
  
  if (subGroupId) {
    query.sub_group = subGroupId;
  }
  
  return this.find(query)
    .populate("main_group")
    .populate("sub_group")
    .populate("parameters.test_item")
    .sort({ display_order: 1, panel_name: 1 });
};

// Pre-save middleware
ListestPanelSchema.pre("save", function(next) {
  if (!this.panel_code) {
    // Generate panel code from name
    this.panel_code = this.panel_name
      .toUpperCase()
      .replace(/\s+/g, '_')
      .replace(/[^A-Z0-9_]/g, '');
  }
  
  // Ensure display_order is set
  if (this.display_order === undefined) {
    const self = this;
    this.constructor.find({}).sort({ display_order: -1 }).limit(1)
      .then(([lastPanel]) => {
        self.display_order = lastPanel ? lastPanel.display_order + 1 : 1;
        next();
      })
      .catch(next);
  } else {
    next();
  }
});

module.exports = mongoose.model("ListestPanel", ListestPanelSchema);