const mongoose = require("mongoose");

const sponsorSchema = new mongoose.Schema({
  apply_nabh_price: Boolean,
  authority: String, // To be changes. Will come from Discount Authority Master
  boarding_dis: String,
  status: {
    type: String,
    enum: ["active", "default", "inactive", "deleted"],
    required: true,
  },
  createdAt: {
    type: Date,
    required: true,
    default: Date.now,
  },
  discount: String,
  indent_company: String,
  ipd_bill_report: String,
  ipd_cover_note: String,
  ipd_disc: String,
  ipd_lab_dis: String,
  ipd_series: String, // To be changed, will come from some dropdown
  medical: {
    opd_rad_disc: String,
    ipd_rad_disc: String,
  },
  medical_report: String,
  medicine_sale_on: String,
  name: String,
  opd_bill_report: String,
  opd_dis: String,
  opd_lab_dis: String,
  opd_note_rep: String,
  opd_proc: String,
  opd_series: String,
  payee: String,
  payment_mode: String,
  price_list: String,
  radiology: {
    opd_rad_disc: String,
    ipd_rad_disc: String,
  },
  ref_form_req: String,
  reg_charge: String,
  require_card_category_reg: Boolean,
  require_claim_id: Boolean,
  show_advance: String,
  tag_category: String,
  type: String,
});

module.exports = mongoose.model("sponsor", sponsorSchema);
