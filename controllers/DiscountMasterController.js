const DiscountMasterModel = require("../models/DiscountMasterModel");

exports.createDiscountMaster = async (req, res) => {
  try {
    const {
    DIS_TYPE,
     DOCTOR_SHARE,
    DIS_APPLICABLE,
    DISCOUNT_TYPE,
    DISCOUNT,
    Status,

       } = req.body;
  
    const discount = await DiscountMasterModel.create({DIS_TYPE,DOCTOR_SHARE,DIS_APPLICABLE,DISCOUNT_TYPE,DISCOUNT,Status});
    res.status(200).json({
      success: true,
      discount,
    });
  } catch (err) {
    console.log(err);
  }
};
