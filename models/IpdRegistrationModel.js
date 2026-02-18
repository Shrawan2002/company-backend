const mongoose = require("mongoose");

const ipdRegistrationSchema = new mongoose.Schema({

  PATIENT_NAME: {
    type: String,
  },
  DOCTOR_NAME: {
    type: String,
  },
  SPONSOR: {
    type: String,
  },
  DATE: {
    type: String,
  },
  GUARDIAN: {
    type: String,
  },
  AGE: {
    type: String,
  },
  GENDER: {
    type: String,
  },
  ADM_TYPE: {
    type: String,
  },
 
FLOOR_NO:{
  type: String,
},

NUR_STATION:{
 type: String,
},

WARD_NO:{
  type: String,
},

ROOM_NO:{
  type: String,
},

BED_NO:{
  type: String,
},

CHARGE:{
  type: String,
},

JR_DOCTOR:{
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

module.exports = mongoose.model("ipdregistration", ipdRegistrationSchema);
