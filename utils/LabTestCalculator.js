// utils/LabTestCalculator.js
class LabTestCalculator {
    static calculateParameter(formula, parameters, values) {
        try {
            // console.log('🔍 CALCULATION STARTED');
            // console.log('Formula:', formula);
            // console.log('Parameters:', parameters.map(p => ({ name: p.name, isCalculated: p.isCalculated })));
            // console.log('Values:', values);

            // Build parameter values object
            const paramValues = {};
            parameters.forEach(param => {
                if (param && param.name) {
                    paramValues[param.name] = values[param.name] !== undefined ? values[param.name] : 0;
                }
            });

            //console.log('Parameter values:', paramValues);

            // Extract all parameter names for destructuring
            const paramNames = Object.keys(paramValues);
            // console.log('Parameter names for destructuring:', paramNames);

            // Build the function with parameter destructuring
            const functionBody = `
      "use strict";
      const { ${paramNames.join(', ')} } = this;
      return (${formula});
    `;

            //console.log('Function body:', functionBody);

            // Create and execute the function
            const calcFunction = new Function(functionBody);
            const result = calcFunction.call(paramValues);

            //  console.log(`🎯 Result: ${result}`);
            //  console.log('✅ CALCULATION SUCCESS');

            if (typeof result === 'number') {
                return Number(result.toFixed(2));
            }

            return result;
        } catch (error) {
            // console.error('❌ CALCULATION FAILED:', error.message);
            // console.error('Stack:', error.stack);
            throw new Error(`Calculation failed for formula: ${formula}. Error: ${error.message}`);
        }
    }

    static validateFormulaDependencies(formula, allParameters) {
        // Validate inputs
        if (!formula || typeof formula !== 'string') {
            return {
                isValid: false,
                missingDependencies: [],
                usedParameters: [],
                error: 'Formula must be a non-empty string'
            };
        }

        if (!allParameters || !Array.isArray(allParameters)) {
            return {
                isValid: false,
                missingDependencies: [],
                usedParameters: [],
                error: 'Parameters must be an array'
            };
        }

        const parameterNames = allParameters
            .filter(param => param && param.name)
            .map(p => p.name);

        try {
            const regex = /[a-zA-Z_$][a-zA-Z0-9_$]*/g;
            const matches = formula.match(regex) || [];

            const usedParameters = matches.filter(match =>
                !['Math', 'round', 'sum', 'avg', 'max', 'min', 'sqrt', 'log', 'pow'].includes(match)
            );

            const missingDependencies = usedParameters.filter(param =>
                !parameterNames.includes(param)
            );

            return {
                isValid: missingDependencies.length === 0,
                missingDependencies,
                usedParameters,
                error: null
            };
        } catch (error) {
            return {
                isValid: false,
                missingDependencies: [],
                usedParameters: [],
                error: `Formula validation error: ${error.message}`
            };
        }
    }

    // New method to safely test formulas
    static testFormulas(parameters, sampleValues = {}) {
        try {
            const results = {};
            const errors = [];

            if (!parameters || !Array.isArray(parameters)) {
                throw new Error('Parameters must be an array');
            }

            // Filter calculated parameters
            const calculatedParams = parameters.filter(param =>
                param && param.isCalculated && param.formula && param.name
            );

            // Calculate each parameter
            calculatedParams.forEach(param => {
                try {
                    const validation = this.validateFormulaDependencies(param.formula, parameters);

                    if (!validation.isValid) {
                        errors.push({
                            parameter: param.name,
                            error: `Invalid dependencies: ${validation.missingDependencies.join(', ')}`
                        });
                        results[param.name] = null;
                        return;
                    }

                    const result = this.calculateParameter(param.formula, parameters, sampleValues);
                    results[param.name] = result;
                } catch (error) {
                    errors.push({
                        parameter: param.name,
                        error: error.message
                    });
                    results[param.name] = null;
                }
            });

            return {
                success: errors.length === 0,
                results,
                errors
            };
        } catch (error) {
            return {
                success: false,
                results: {},
                errors: [{ error: error.message }]
            };
        }
    }
}

module.exports = LabTestCalculator;