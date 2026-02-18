const mongoose = require('mongoose');

const TestResultSchema = new mongoose.Schema({
  parameter: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  value: mongoose.Schema.Types.Mixed,
  textValue: String,
  numericValue: Number,
  unit: String,
  status: {
    type: String,
    enum: ['normal', 'low', 'high', 'critical_low', 'critical_high', 'abnormal'],
    default: 'normal'
  },
  referenceRange: String,
  remarks: String,
  verified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user'
  },
  verifiedAt: Date
}, { timestamps: true });



const ServiceResultSchema = new mongoose.Schema({
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'listestmaster',
    required: true
  },
  results: [TestResultSchema],
  technician: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user'
  },
  testedAt: Date,
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user'
  },
  verifiedAt: Date,
  status: {
    type: String,
    enum: ['pending', 'collected', 'testing', 'completed', 'verified', 'released'],
    default: 'pending'
  },
  remarks: String,
  instrument: String,
  method: String
}, { timestamps: true });

const InvestigationResultSchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'investiagtionBooking',
    required: true
  },
  barcode_no: {
    type: String,
    required: true
  },
  uhid: String,
  ipd_no: String,
  patient_name: String,
  age: String,
  age_in_days: Number,
  gender: String,
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor'
  },
  service_results: [ServiceResultSchema],
  overall_status: {
    type: String,
    enum: ['pending', 'partial', 'completed', 'verified', 'released'],
    default: 'pending'
  },
  releasedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user'
  },
  releasedAt: Date,
  printed: {
    type: Boolean,
    default: false
  },
  printedAt: Date,
  printedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user'
  },
  createdBy: String,
  updatedBy: String,
  organisation: String,
  CreatedByDevice: String,
  updatedByDevice: String
}, {
  timestamps: true
});

// Pre-save middleware to update overall status
InvestigationResultSchema.pre('save', function (next) {
  const statusCount = {
    pending: 0,
    collected: 0,
    testing: 0,
    completed: 0,
    verified: 0,
    released: 0
  };

  this.service_results.forEach(service => {
    statusCount[service.status] = (statusCount[service.status] || 0) + 1;
  });

  const totalServices = this.service_results.length;

  if (statusCount.released === totalServices) {
    this.overall_status = 'released';
  } else if (statusCount.verified === totalServices) {
    this.overall_status = 'verified';
  } else if (statusCount.completed === totalServices) {
    this.overall_status = 'completed';
  } else if (statusCount.pending === totalServices) {
    this.overall_status = 'pending';
  } else {
    this.overall_status = 'partial';
  }

  next();
});

// Method to calculate derived parameters
// Method to calculate derived parameters - FIXED VERSION
InvestigationResultSchema.methods.calculateDerivedResults = async function (serviceId) {
  try {
    const serviceResult = this.service_results.id(serviceId);
    if (!serviceResult) throw new Error('Service result not found');

    // Get the test master data
    const testMaster = await mongoose.model('listestmaster').findById(serviceResult.service);
    if (!testMaster) throw new Error('Test master not found');

    const inputValues = {};

    // Collect input values for calculation
    serviceResult.results.forEach(result => {
      const param = testMaster.parameters.id(result.parameter);
      if (param && !param.isCalculated) {
        inputValues[param.name] = result.numericValue || parseFloat(result.value) || 0;
      }
    });

    // Calculate derived parameters
    const calculatedResults = testMaster.calculateResults(inputValues);

    // Update calculated results
    testMaster.parameters.forEach(param => {
      if (param.isCalculated && calculatedResults[param.name] !== undefined) {
        const existingResult = serviceResult.results.find(r =>
          r.parameter.toString() === param._id.toString()
        );

        if (existingResult) {
          existingResult.value = calculatedResults[param.name].toString();
          existingResult.numericValue = calculatedResults[param.name];
          existingResult.unit = param.unit;
        } else {
          serviceResult.results.push({
            parameter: param._id,
            value: calculatedResults[param.name].toString(),
            numericValue: calculatedResults[param.name],
            unit: param.unit,
            status: 'normal'
          });
        }
      }
    });

    return this.save();
  } catch (error) {
    console.error('Error in calculateDerivedResults:', error);
    throw error;
  }
};

// Method to validate results against reference ranges
InvestigationResultSchema.methods.validateResults = function (serviceId) {
  const serviceResult = this.service_results.id(serviceId);
  if (!serviceResult) return;

  return mongoose.model('listestmaster').findById(serviceId)
    .then(testMaster => {
      serviceResult.results.forEach(result => {
        const param = testMaster.parameters.id(result.parameter);
        if (param && result.numericValue !== undefined) {
          result.status = getResultStatus(result.numericValue, param);
        }
      });

      return this.save();
    });
};

// Helper function to determine result status
function getResultStatus(value, parameter) {
  // Implementation for reference range checking
  // You can use parameter.referenceRanges based on patient age/gender
  // This is a simplified version
  return 'normal'; // Implement proper logic based on your reference ranges
}

module.exports = mongoose.model('InvestigationResult', InvestigationResultSchema);