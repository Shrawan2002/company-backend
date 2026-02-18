const mongoose = require("mongoose");

const schemSchema = new mongoose.Schema({
  PATIENT_NAME: {
    type: String,
  },

  PATIENT_PHOTO: {
    type: String,
  },

  AGE: {
    type: String,
  },
  GENDER: {
    type: String,
  },

  COUNTRY: {
    type: String,
  },
  STATE: {
    type: String,
  },
  CITY: {
    type: String,
  },
  ADRESS: {
    type: String,
  },
  MOBILE_NO: {
    type: String,
  },
  EMAIL_ID: {
    type: String,
  },
  AADHAR_NO: {
    type: String,
  },
  CHARGE: {
    type: String,
  },
  SCHEME_VALID_FROM: {
    type: String,
  },
  SCHEME_VALID_TO: {
    type: String,
  },
  Status: {
    type: String,
  },

  CARD_NO: {
    type: Number,

  },

  uuid: {
    type: String,
  },
  create_at: {
    type: Date,
    default: Date.now,
  },


});


async function getNextCardNo(){
  try{
    const maxCardNo = await this.model('scheme').find().sort({CARD_NO: -1 }).limit(1);
    return maxCardNo.length ? maxCardNo[0].CARD_NO + 1 :10000000;

  }catch(error){
    throw(error)
  }
}


schemSchema.pre("save",async function(next){
  try{
    if(!this.CARD_NO){
      this.CARD_NO = await getNextCardNo.call(this)
    }
    next()
  }catch(error){
    next(error)
  }
})



module.exports = mongoose.model("scheme", schemSchema);
