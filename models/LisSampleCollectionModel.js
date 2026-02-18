const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const LisSampleCollectionSchema = new Schema({
  uhid: {
    type: String,
  },
  ipd_no: {
    type: String,
  },
  bill_no: String,
  barcode_no: {
    type: String,
  },
  patient_name: {
    type: String,
  },
  age: {
    type: String,
  },
  gender :{
      type: String
  },
  doctor : {
 type: mongoose.Schema.Types.ObjectId,
  ref: "Doctor"
  },
  mobile_no: {
    type: String,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  time: {
    type: String,
  },
  collection_sample: {
    type: String,
  },
  booking_type: {
    type: String,
  },
  createdBy : String,
  updatedBy: String,
  organisation : String,
  CreatedByDevice : String,
  updatedByDevice : String,
  updatedAt: {
    type: Date,
  },
  service_items: [
    {
      service: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ListestPanel"
      },
      quantity: {
        type: Number,
      },
      rate: {
        type: Number,
      },
      amount: {
        type: Number,
      },
      disc_amt: {
        type: Number,
      },
      net_amt: {
        type: Number,
      },
      collected: {
        type: Boolean,
        default: true,
      },
      result: {
        type: Boolean,
        default: false
      },
    },
  ],
});

module.exports = mongoose.model(
  "LisSampleCollection",
  LisSampleCollectionSchema
);
