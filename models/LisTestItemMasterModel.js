const mongoose = require('mongoose');

// Name Generator Utility
class ParameterNameGenerator {
  static generateName(label) {
    if (!label || typeof label !== 'string') {
      throw new Error('Label must be a non-empty string');
    }

    const medicalAbbreviations = {
      'hemoglobin': 'hgb', 'white blood cell count': 'wbc', 'red blood cell count': 'rbc',
      'platelet count': 'plt', 'aspartate aminotransferase': 'ast', 'alanine aminotransferase': 'alt',
      'blood urea nitrogen': 'bun', 'creatinine': 'creat', 'sodium': 'na', 'potassium': 'k',
      'chloride': 'cl', 'bicarbonate': 'hco3', 'total protein': 'tp', 'albumin': 'alb',
      'globulin': 'glob', 'a/g ratio': 'ag_ratio', 'total cholesterol': 'chol',
      'triglycerides': 'tg', 'high density lipoprotein': 'hdl', 'low density lipoprotein': 'ldl'
    };

    const lowerLabel = label.toLowerCase().trim();
    if (medicalAbbreviations[lowerLabel]) {
      return medicalAbbreviations[lowerLabel];
    }

    const parenMatch = label.match(/\(([^)]+)\)/);
    if (parenMatch) {
      const abbreviation = parenMatch[1].toLowerCase().replace(/\s+/g, '_');
      if (/^[a-z][a-z0-9_]*$/.test(abbreviation)) {
        return abbreviation;
      }
    }

    let name = label
      .toLowerCase()
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .trim()
      .replace(/\s+/g, '_')
      .replace(/^_+|_+$/g, '');

    if (!name) name = 'param';
    else if (!/^[a-z]/.test(name)) name = 'p_' + name;

    return name;
  }

  static generateUniqueName(label, existingNames = []) {
    let baseName = this.generateName(label);
    let finalName = baseName;
    let counter = 1;
    
    while (existingNames.includes(finalName)) {
      finalName = `${baseName}_${counter}`;
      counter++;
    }
    
    return finalName;
  }
}

// Calculation Engine
class LabTestCalculator {
  static calculateParameter(formula, parameters, values) {
    try {
      const context = {
        Math: Math,
        round: (value, decimals = 2) => Number(Math.round(value + 'e' + decimals) + 'e-' + decimals),
        sum: (...args) => args.reduce((a, b) => a + b, 0),
        avg: (...args) => args.reduce((a, b) => a + b, 0) / args.length,
        max: (...args) => Math.max(...args),
        min: (...args) => Math.min(...args),
        sqrt: (x) => Math.sqrt(x),
        log: (x) => Math.log(x),
        pow: (x, y) => Math.pow(x, y)
      };

      parameters.forEach(param => {
        const value = values[param.name] !== undefined ? values[param.name] : 0;
        context[param.name] = value;
      });

      const result = Function('"use strict"; return (' + formula + ')')().call(context);
      
      if (typeof result === 'number') {
        return Number(result.toFixed(2));
      }
      
      return result;
    } catch (error) {
      throw new Error(`Calculation failed for formula: ${formula}. Error: ${error.message}`);
    }
  }

  static validateFormulaDependencies(formula, allParameters) {
    const parameterNames = allParameters.map(p => p.name);
    const regex = /[a-zA-Z_$][a-zA-Z0-9_$]*/g;
    const matches = formula.match(regex) || [];
    
    const usedParameters = matches.filter(match => 
      !['Math', 'round', 'sum', 'avg', 'max', 'min', 'sqrt', 'log', 'pow'].includes(match)
    );
    
    const missingDependencies = usedParameters.filter(param => !parameterNames.includes(param));
    
    return {
      isValid: missingDependencies.length === 0,
      missingDependencies,
      usedParameters
    };
  }
}

// Reference Range Schema
const ReferenceRangeSchema = new mongoose.Schema({
  gender: { type: String, enum: ['male', 'female', 'other', 'all'], default: 'all' },
  age_from: { type: Number },
  age_to: { type: Number },
  age_from_in_days: { type: Number },
  age_to_in_days: { type: Number },
  range_from: { type: Number },
  range_to: { type: Number },
  cric_range_from: { type: Number },
  cric_range_to: { type: Number }
});

// Parameter Schema
const ParameterSchema = new mongoose.Schema({
  name: { 
    type: String,
    validate: {
      validator: function(v) {
        return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(v);
      },
      message: 'Parameter name must be a valid JavaScript identifier'
    }
  },
  label: { 
    type: String, 
    required: true,
    set: function(label) {
      this._label = label;
      return label;
    }
  },
  unit: { type: String },
  inputType: { 
    type: String,
    enum: ['numeric', 'text', 'paragraph', 'calculated', 'readonly'],
    default: 'text'
  },
  defaultResult: { type: String },
  referenceRangeText: { type: String },
  referenceRanges: [ReferenceRangeSchema],
  helpDescriptions: { type: String },
  groupBy: { type: String },
  formula: { type: String },
  dependsOn: [{ type: String }],
  calculationType: {
    type: String,
    enum: ['javascript', 'arithmetic', 'conditional'],
    default: 'arithmetic'
  },
  isCalculated: { type: Boolean, default: false },
  decimalPlaces: { type: Number, default: 2 },
  isVisible: { type: Boolean, default: true }
});

// Virtual for displaying formatted name
ParameterSchema.virtual('displayName').get(function() {
  return this.label || this.name;
});

// Main Lab Test Schema
const LabTestSchema = new mongoose.Schema({
  test_name: { type: String, required: true },
  shortName: { type: String, required: true },
  lonicCode: { type: String, default: "" },
  code: { type: String },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'liscategorymaster' },
  tubeid: { type: mongoose.Schema.Types.ObjectId, ref: 'listubetype' },
  
  // === NEW COLLECTION FIELDS ===
  // Sample Collection Details
  sampleType: {
    type: String,
    enum: ['blood', 'urine', 'stool', 'sputum', 'csf', 'tissue', 'swab', 'other'],
    required: true,
    default: 'blood'
  },
  
  sampleVolume: {
    amount: { type: Number },
    unit: { type: String, default: 'ml' }
  },
  
  // Multiple tube support
  additionalTubes: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'listubetype' 
  }],
  
  // Collection Instructions
  collectionInstructions: [{
    instruction: { type: String, required: true },
    type: { 
      type: String, 
      enum: ['preparation', 'during_collection', 'post_collection', 'storage'],
      default: 'during_collection'
    },
    critical: { type: Boolean, default: false }
  }],
  
  // Fasting Requirements
  fastingRequired: { type: Boolean, default: false },
  fastingHours: { type: Number },
  
  // Special Instructions
  specialPreparation: { type: String },
  
  // Timing Constraints
  optimalCollectionTime: { type: String },
  stability: {
    roomTemp: { type: Number }, // hours
    refrigerated: { type: Number }, // hours
    frozen: { type: Number } // hours
  },
  
  // Collection Restrictions
  cannotCollectWith: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'listestmaster' 
  }],
  
  // Turnaround Time
  turnaroundTime: {
    routine: { type: Number }, // hours
    stat: { type: Number }, // hours
    unit: { type: String, default: 'hours' }
  },
  // === END NEW COLLECTION FIELDS ===
  
  storagetype: { type: String, default: "" },
  price: { type: Number, min: 0 },
  testType: {
    type: String,
    required: true,
    enum: ['single_parameter', 'multi_parameter', 'multi_parameter_nested', 'document']
  },
  parameters: [ParameterSchema],
  method: { type: String },
  instrument: { type: String },
  interpretation: { type: String },
  notes: { type: String },
  comments: { type: String },
  status: {
    type: String,
    enum: ['active', 'inactive', 'deleted'],
    default: 'active'
  },
}, {
  timestamps: true
});

// Pre-save middleware
LabTestSchema.pre('save', function(next) {
  if (this.parameters && this.isModified('parameters')) {
    const existingNames = [];
    
    this.parameters.forEach((param) => {
      if (!param.name || (param._label && param._label !== param.label)) {
        param.name = ParameterNameGenerator.generateUniqueName(param.label, existingNames);
      }
      existingNames.push(param.name);
    });
  }
  next();
});

// Pre-validate middleware
LabTestSchema.pre('validate', function(next) {
  if (this.parameters) {
    this.parameters.forEach((param, index) => {
      if (!param.name && param.label) {
        param.name = ParameterNameGenerator.generateName(param.label);
      }
      
      if (!param.name) {
        return next(new Error(`Parameter at index ${index} must have a label`));
      }

      if (param.formula) {
        const validation = LabTestCalculator.validateFormulaDependencies(param.formula, this.parameters);
        if (!validation.isValid) {
          return next(new Error(
            `Parameter "${param.label}": Formula depends on unknown parameters: ${validation.missingDependencies.join(', ')}`
          ));
        }
      }
    });
  }
  next();
});

// Instance methods
LabTestSchema.methods.calculateResults = function(inputValues) {
  const results = {};
  const inputParams = this.parameters.filter(p => !p.isCalculated);
  const calculatedParams = this.parameters.filter(p => p.isCalculated);
  
  inputParams.forEach(param => {
    results[param.name] = inputValues[param.name] !== undefined ? inputValues[param.name] : null;
  });
  
  const calculatedOrder = this.getCalculationOrder(calculatedParams);
  
  calculatedOrder.forEach(paramName => {
    const param = calculatedParams.find(p => p.name === paramName);
    if (param && param.formula) {
      try {
        results[param.name] = LabTestCalculator.calculateParameter(param.formula, this.parameters, results);
      } catch (error) {
        results[param.name] = null;
        console.error(`Calculation failed for ${param.label}:`, error.message);
      }
    }
  });
  
  return results;
};

LabTestSchema.methods.getCalculationOrder = function(calculatedParams) {
  const order = [];
  const remaining = [...calculatedParams];
  
  while (remaining.length > 0) {
    const ready = remaining.filter(param => 
      param.dependsOn.every(dep => order.includes(dep))
    );
    
    if (ready.length === 0) {
      throw new Error('Circular dependency detected in formulas');
    }
    
    ready.forEach(param => {
      order.push(param.name);
      remaining.splice(remaining.indexOf(param), 1);
    });
  }
  
  return order;
};

// === NEW INSTANCE METHODS ===
/**
 * Get complete collection details with populated tube information
 */
LabTestSchema.methods.getCollectionDetails = async function() {
  await this.populate('tubeid additionalTubes');
  
  const allTubes = [this.tubeid, ...(this.additionalTubes || [])].filter(Boolean);
  
  return {
    testName: this.test_name,
    shortName: this.shortName,
    sampleType: this.sampleType,
    sampleVolume: this.sampleVolume,
    tubes: allTubes.map(tube => ({
      tube_code: tube.tube_code,
      description: tube.description,
      color: tube.color,
      additive: tube.additive,
      typical_volume_ml: tube.typical_volume_ml,
      draw_order: tube.draw_order
    })),
    totalVolume: this.calculateTotalVolume(allTubes),
    fastingRequired: this.fastingRequired,
    fastingHours: this.fastingHours,
    specialPreparation: this.specialPreparation,
    instructions: this.getFormattedInstructions(),
    stability: this.stability,
    optimalCollectionTime: this.optimalCollectionTime
  };
};

/**
 * Calculate total volume needed
 */
LabTestSchema.methods.calculateTotalVolume = function(tubes) {
  const totalVolume = tubes.reduce((total, tube) => {
    return total + (tube.typical_volume_ml || 0);
  }, 0);
  
  return {
    amount: totalVolume,
    unit: 'ml',
    minimumRequired: Math.ceil(totalVolume * 0.8) // Account for minimum fill levels
  };
};

/**
 * Get formatted instructions for collection personnel
 */
LabTestSchema.methods.getFormattedInstructions = function() {
  const instructions = {
    preparation: [],
    duringCollection: [],
    afterCollection: [],
    storage: []
  };
  
  (this.collectionInstructions || []).forEach(inst => {
    switch(inst.type) {
      case 'preparation':
        instructions.preparation.push({
          instruction: inst.instruction,
          critical: inst.critical
        });
        break;
      case 'during_collection':
        instructions.duringCollection.push({
          instruction: inst.instruction,
          critical: inst.critical
        });
        break;
      case 'post_collection':
        instructions.afterCollection.push({
          instruction: inst.instruction,
          critical: inst.critical
        });
        break;
      case 'storage':
        instructions.storage.push({
          instruction: inst.instruction,
          critical: inst.critical
        });
        break;
    }
  });
  
  return instructions;
};
// === END NEW INSTANCE METHODS ===

// Static methods
LabTestSchema.statics.formatResultsForDisplay = function(results, parameters) {
  return parameters.map(param => ({
    label: param.label,
    name: param.name,
    value: results[param.name],
    unit: param.unit,
    isCalculated: param.isCalculated,
    inputType: param.inputType,
    referenceRange: param.referenceRangeText,
    helpDescriptions: param.helpDescriptions
  }));
};

// === NEW STATIC METHODS ===
/**
 * Get collection requirements for multiple tests
 */
LabTestSchema.statics.getCollectionRequirements = async function(testIds) {
  const tests = await this.find({ _id: { $in: testIds } })
    .populate('tubeid')
    .populate('additionalTubes');
  
  const collectionSummary = {
    totalTests: tests.length,
    sampleTypes: [...new Set(tests.map(t => t.sampleType))],
    tubesNeeded: [],
    totalVolume: { amount: 0, unit: 'ml' },
    specialRequirements: [],
    conflicts: [],
    instructions: {
      preparation: [],
      duringCollection: [],
      afterCollection: []
    }
  };
  
  const tubeMap = new Map();
  
  tests.forEach(test => {
    // Collect all tubes
    const testTubes = [test.tubeid, ...(test.additionalTubes || [])].filter(Boolean);
    
    testTubes.forEach(tube => {
      const tubeId = tube._id.toString();
      if (tubeMap.has(tubeId)) {
        tubeMap.get(tubeId).count++;
      } else {
        tubeMap.set(tubeId, {
          tube: tube,
          count: 1
        });
      }
    });
    
    // Collect special requirements
    if (test.fastingRequired) {
      collectionSummary.specialRequirements.push({
        type: 'fasting',
        hours: test.fastingHours,
        test: test.test_name
      });
    }
    
    if (test.specialPreparation) {
      collectionSummary.specialRequirements.push({
        type: 'preparation',
        instruction: test.specialPreparation,
        test: test.test_name
      });
    }
    
    // Aggregate instructions
    const testInstructions = test.getFormattedInstructions();
    collectionSummary.instructions.preparation.push(...testInstructions.preparation);
    collectionSummary.instructions.duringCollection.push(...testInstructions.duringCollection);
    collectionSummary.instructions.afterCollection.push(...testInstructions.afterCollection);
  });
  
  collectionSummary.tubesNeeded = Array.from(tubeMap.values());
  collectionSummary.totalVolume.amount = collectionSummary.tubesNeeded.reduce((total, item) => {
    return total + (item.tube.typical_volume_ml * item.count);
  }, 0);
  
  // Remove duplicate instructions
  collectionSummary.instructions.preparation = [...new Set(collectionSummary.instructions.preparation.map(i => i.instruction))];
  collectionSummary.instructions.duringCollection = [...new Set(collectionSummary.instructions.duringCollection.map(i => i.instruction))];
  collectionSummary.instructions.afterCollection = [...new Set(collectionSummary.instructions.afterCollection.map(i => i.instruction))];
  
  return collectionSummary;
};

/**
 * Check test compatibility for collection
 */
LabTestSchema.statics.checkCollectionCompatibility = function(testIds) {
  return this.find({ _id: { $in: testIds } }).then(tests => {
    const conflicts = [];
    
    tests.forEach(test => {
      (test.cannotCollectWith || []).forEach(forbiddenTestId => {
        if (testIds.includes(forbiddenTestId.toString())) {
          conflicts.push({
            test1: test.test_name,
            test2: tests.find(t => t._id.toString() === forbiddenTestId.toString())?.test_name
          });
        }
      });
    });
    
    return {
      compatible: conflicts.length === 0,
      conflicts: conflicts
    };
  });
};


module.exports = mongoose.model('listestmaster', LabTestSchema);