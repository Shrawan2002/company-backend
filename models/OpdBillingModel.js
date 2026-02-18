const mongoose = require("mongoose");

const serviceItemSchema = new mongoose.Schema(
  {
    type: String,
    doctor: String,
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceMaster",
    },
    quantity: Number,
    rate: Number,
    amount: Number, 
    disc_amt: Number,
    gst_amt: Number,
    net_amt: Number,
    status:{
    type: String,
    enum: ["active", "inactive", "deleted"],
    required: true,
    default: "active",
    },
    isSampleCollected: {
      type: Boolean,
    },
    billingDate: {
      type: Date,
      default: new Date(),
    },
  },
  { _id: false }
);


serviceItemSchema.pre("save", function (next) {
  console.log(this);
  if (this.type === "L") {
    this.isSampleCollected = false;
  }
  next();
});


serviceItemSchema.pre("findOneAndUpdate", function (next) {
  const update = this.getUpdate(); 
  if (update.type === "L") {
    update.isSampleCollected = false;
  }
  next();
});


serviceItemSchema.pre("updateOne", function (next) {
  const update = this.getUpdate();
  if (update.type === "L") {
    update.isSampleCollected = false;
  }
  next();
});

const opdBillingSchema = new mongoose.Schema({
  uhid: {
    type: String,
    required: true,
   
  },
  op_no: {
    type: String,
    required: true,
  },
  date: Date,
  time: String,
  aca_jr_id: String,
  date: Date,
  time: String,
  auth_code: String,
  balance_amt: Number,
  bank_cash: String,
  bill_no: {
    type: String,
    unique: true,
    required: true,
  },
  bill_type: String,
  cheque_no: String,
  disc_amt: Number,
  gst_amt: Number,
  net_amt: Number,
  out_sourced: String,
  pay_mode: String,
  pay_mode_1:String,
  pay_mode_2:String,
  rec_amt_1: Number,
  rec_amt_2: Number,
  service_disc: String,
  tds_amt: Number,
  total_amt: Number,
  total_qty: Number,
  total_recpt: Number,
  remarks:String,
  radiology_acknowledge:{
   type:Boolean,
   default:false
  },
  investigation: {
    type: Boolean,
    default: false,
  },
  service_items: [serviceItemSchema],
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

module.exports = mongoose.model("opdBilling", opdBillingSchema);
