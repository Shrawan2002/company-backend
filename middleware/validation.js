const validateLabTest = (req, res, next) => {
  const { name, shortName, price, testType, parameters } = req.body;
  
  const errors = [];
  
  if (!name || name.trim() === '') {
    errors.push('Test name is required');
  }
  
  if (!shortName || shortName.trim() === '') {
    errors.push('Short name is required');
  }
  
  if (!price || price < 0) {
    errors.push('Valid price is required');
  }
  
  if (!testType || !['single_parameter', 'multi_parameter', 'multi_parameter_nested', 'document'].includes(testType)) {
    errors.push('Valid test type is required');
  }
  
  if (parameters && Array.isArray(parameters)) {
    parameters.forEach((param, index) => {
      if (!param.label || param.label.trim() === '') {
        errors.push(`Parameter at index ${index} must have a label`);
      }
      
      if (param.isCalculated && param.formula && !param.dependsOn) {
        errors.push(`Calculated parameter "${param.label}" must have dependencies defined`);
      }
    });
  }
  
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: errors.join(', ')
    });
  }
  
  next();
};

const validateCalculation = (req, res, next) => {
  const { parameterValues } = req.body;
  
  if (!parameterValues || typeof parameterValues !== 'object') {
    return res.status(400).json({
      success: false,
      error: 'Parameter values are required'
    });
  }
  
  next();
};

module.exports = {
  validateLabTest,
  validateCalculation
};