const mongoose = require('mongoose');

const ICPDiagnosisSchema = new mongoose.Schema({
    icp_version: {
        type: String,
        required: true,
      },
    icp_chapter: {
        type: String,
        
    },
    icp_code :{
        type: String,
    },
    description:{
        type: String,
        required:true
    },
    
  icp_group: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'icpgroup',
  },
  icp_subgroup: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'icpsubgroup',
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

module.exports = mongoose.model('icpdiagnosis', ICPDiagnosisSchema);
