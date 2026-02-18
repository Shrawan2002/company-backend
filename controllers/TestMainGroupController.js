const TestMainGroupModel = require("../models/TestMainGroupModel");

exports.createTestMainGroup = async (req, res) => {
  try {
    const {INVOICE_NO,Status} = req.body;
  
    const TestMainGroup = await TestMainGroupModel.create({INVOICE_NO,Status});
    res.status(200).json({
      success: true,
      TestMainGroup,
    });
  } catch (err) {
    console.log(err);
  }
};
