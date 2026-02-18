const mongoose = require("mongoose");


const LicenceRegistrationSchema = new mongoose.Schema({
      licence_name: {
        type: String,
        require: true
      },
      licence_type: {
        type: String,
        require: true
      },
      licence_email: {
        type: String,
        require: true
      },
      password: {
        type: String,
        require: true
      },
      mobile: {
        type: String,
        require: true
      },
      city: {
        type: String,
        require: true
      },
      state: {
        type: String,
        require: true
      },
      pin_code: {
        type: String,
        require: true
      },
      admin_name: {
        type: String,
        require: true
      },
      admin_mobile: {
        type: String,
        require: true
      },
      expire_date: {
        type: String,
        require: true
      },
      mac_address_data: {
        type: String,
        require: true
      },
      createdAt: {
        type: Date,
        default: Date.now,
    },
      
});

module.exports = mongoose.model("licenceRegistration", LicenceRegistrationSchema);