const mongoose = require("mongoose");

const donationListSchema = mongoose.Schema({
 component: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "component",
  },
  blood_group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "bloodbankgroup",
  },
  batch_no : String,
  exp_date:Date,
  serial_no:String,
  quantity:{
    type: Number,
    default:0
  },
},
{
  timestamps: true,
}
)


const referralListSchema = mongoose.Schema({
  component: {
     type: mongoose.Schema.Types.ObjectId,
     ref: "component",
   },
   blood_group: {
     type: mongoose.Schema.Types.ObjectId,
     ref: "bloodbankgroup",
   },
   batch_no : String,
   exp_date:Date,
   serial_no:String,
   quantity:{
     type: Number,
     default:0
   },
   rate: Number,
   donor_disc: Number,
   amount: Number,

 },
 {
  timestamps: true,
}
)

const Donorschema = mongoose.Schema({
  date: Date,
  time: String,
  blood_type: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "bloodbankgroup",
  },
  patient_name: {
    type: String,
    required: true,
  },
  donation_list:[donationListSchema],
  referral_list:[referralListSchema],
  dob: Date,
  gender: String,
  dob: Date,
  country: String,
  state: String,
  city:String,
  address: String,
  occupation: String,
  mobile_no:String,
  email: String,
  address: String,
  weight: String,
  pulse:String,
  hb: String,
  bp: Number,
  temp: Number,
  last_donated: Date,
  donated_yes: String,
  donated_no:String,
  tattooing : String,
  ear_piercing:String,
  dental_extraction:String,
  heart_disease:String,
  diabetes:String,
  sexually_transmitted_diseases:String,
  lung_diseases:String,
  allergic_diseases:String,
  epilepsy:String,
  jaundice: String,
  fainting_spells: String,
  cancer_malignant_disease:String,
  blood_pressure: String,
  kidney_disease:String,
  blood_disorder:String,
  antibiotics:String,
  aspirin:String,
  alcohol:String,
  steroids:String,
  vaccination:String,
  dog_bites_rabies_vaccine: String,
  major:String,
  minor:String,
  blood_transfusion:String,
  status: {
    type: String,
    enum: ["active", "default", "inactive", "deleted"],
    default: "active",
    required: true,
  },
  createdBy: String,
  updatedBy: String,
  organisation: String,
  CreatedByDevice: String,
  updatedByDevice: String,
  updatedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("donormasters", Donorschema);
