const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  ADM_NO: {
    type: String,
  },

  PATIENT_NAME: {
    type: String,
  },

  DOCTOR_NAME: {
    type: String,
  },

  BED: {
    type: String,
  },

  PAYEMENT_MODE: {
    type: String,
  },

  PAYMENT_TYPE: {
    type: String,
  },

  REC_AMOUNT: {
    type: String,
  },

  REMARKS: {
    type: String,
  },

  Status: {
    type: String,
    default:'Active'
  },


  uuid: {
    type: String,
  },
  create_at:{
    type:Date,
    default:Date.now,
  }
});

module.exports = mongoose.model("payment", paymentSchema);
