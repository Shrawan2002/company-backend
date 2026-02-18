const DiscountAuthorityModel = require("../models/DiscountAuthorityModel");

exports.creatediscountauthority = async (req, res) => {
  try {
    const {DIS_AUTHORITY,LIMIT_TYPE} = req.body;
  
    const authority = await  DiscountAuthorityModel.create({DIS_AUTHORITY,LIMIT_TYPE});
    res.status(200).json({
      success: true,
      authority,
    });
  } catch (err) {
    console.log(err);
  }
};
