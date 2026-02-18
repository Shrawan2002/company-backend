const mongoose = require('mongoose');

const mrdDiagnosisSchema = new mongoose.Schema({
    icd_version: {
        type: String,
        required: true,
      },
    icd_chapter: {
        type: String,
        
    },
    icd_code :{
        type: String,
    },
    diagnosis:{
        type: String,
        required:true
    },
    
  icd_group: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'diagnosisgroup',
  },
  icd_subgroup: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'diagnosisgroup',
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive", "deleted"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model('mrddiagnosis', mrdDiagnosisSchema);
