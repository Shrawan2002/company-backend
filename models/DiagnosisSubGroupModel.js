const mongoose = require('mongoose');

const diagnosissubgroupSchema = new mongoose.Schema({
  diagnosis_group: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'diagnosisgroup',
  },
  diagnosis_subgroup: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive","deleted"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model('diagnosissubgroup', diagnosissubgroupSchema);
