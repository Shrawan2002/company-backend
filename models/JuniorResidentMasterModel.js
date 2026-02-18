const mongoose = require('mongoose');

const juniorResidentSchema = new mongoose.Schema({
  junior_residentname: {
    type: String,
    required: true,
  },
  mobile: {
    type: String,
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department"
  },
  status: {
    type: String,
    required: true,
    enum: ["active", "inactive", "default"],
    default: "active",
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model('juniorresident', juniorResidentSchema);
