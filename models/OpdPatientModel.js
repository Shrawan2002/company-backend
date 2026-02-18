const mongoose = require("mongoose");

const opdpatientSchema = new mongoose.Schema({
  APP_NO: {
    type: String,
  },
  GUARDIAN: {
    type: String,
  },
  AGE: {
    type: String,
  },
  OP_NO: {
    type: String,
  },
  MOTHER_NAME: {
    type: String,
  },
  RELIGION: {
    type: String,
  },
  FIRST_NAME: {
    type: String,
  },
  GENDER: {
    type: String,
  },
  BG: {
    type: String,
  },
  LAST_NAME: {
    type: String,
  },
  BIRTH_DATE: {
    type: String,
  },
  VERTICALS: {
    type: String,
  },
  REF_BY: {
    type: String,
  },
  CONSULT_UNIT: {
    type: String,
  },

  ADDRESS: {
    type: String,
  },

  SPONSOR: {
    type: String,
  },

  REG_LOC: {
    type: String,
  },

  TOWN: {
    type: String,
  },

  CONSULTANT: {
    type: String,
  },

  PATIENT_TYPE: {
    type: String,
  },

  DISTRICT: {
    type: String,
  },

  DEPARTMENT: {
    type: String,
  },

  NATIONALITY: {
    type: String,
  },

  COUNTRY: {
    type: String,
  },

  STATE: {
    type: String,
  },

  MOBILE_NO: {
    type: String,
  },

  CONS_AMT: {
    type: String,
  },

  CITY: {
    type: String,
  },

ALT_MOBILE_NO:{
    type:String,
},

DISC_AMT: {
    type: String,
  },

  PINCODE: {
    type: String,
  },

  AADHAR_NO: {
    type: String,
  },

  TOTAL_AMT: {
    type: String,
  },

  EMAIL: {
    type: String,
  },

REG_AMT:{
    type: String,
},

RECD_AMT: {
    type: String,
  },

BAL_AMT: {
    type: String,
  },

REMARKS: {
    type: String,
  },

RECIEPT_MODE: {
    type: String,
  },

CARD_NO: {
    type: String,
  },

  Status: {
    type: String,
    default:'Active'
  },
  
  uuid: {
    type: String,
  },
  create_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("opdpatient", opdpatientSchema);
