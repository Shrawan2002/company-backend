const mongoose = require("mongoose");

const IntakeDetailsSchema = new mongoose.Schema({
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
  purchase_details:{
    quantity:{
      type: Number,
      default:0
    },
    rate:{
      type: Number,
      default:0
    },
    amount:{
      type: Number,
      default:0
    },
  },
  sold_details:{
    quantity:{
      type: Number,
      default:0
    },
    rate:{
      type: Number,
      default:0
    },
    amount:{
      type: Number,
      default:0
    },
    sold_items_details:[
      {
      date: Date,
      quantity:Number,
      rate: Number,
      donor_disc: Number,
      amount: Number,
      }
    ],
  }  
},
{timestamps:true}
);

const bloodIntakeSchema = new mongoose.Schema({
  bill: {
    pay_mode: String,
    auth_code : String,
    total_qty:{
      type: Number,
      default:0
    },
    total_amt:{
      type:Number,
      default:0
    },
    disc_amt:{
      type: Number,
      default:0
    },
    tds_amt:{
      type: Number,
      default:0
    },
    net_amt:{
      type:Number,
      default:0
    }
  },
  blood_intake_no:{
   type:Number
  },
  blood_bank_type: String,
  associate_blood_bank: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "bloodbankmaster",
    default:null
  },
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "donormasters",
    default:null
  },
  blood_items: [IntakeDetailsSchema],
  status: {
    type: String,
    enum: ["active", "inactive", "deleted"],
    required: true,
    default: "active",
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

module.exports = mongoose.model("bloodintakes", bloodIntakeSchema);
