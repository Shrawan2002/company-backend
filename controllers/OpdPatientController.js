const catchAsyncError = require("../middleware/catchAsyncError");
const OpdPatientModel = require("../models/OpdPatientModel");
const ErrorHandler = require("../utils/errorhandler");


exports.createOpdPatient = catchAsyncError(async (req, res, next) => {
  const { 
    APP_NO,
    GUARDIAN,
    AGE,
    OP_NO,
    MOTHER_NAME,
    RELIGION,
    FIRST_NAME,
    GENDER,
    BG,
    LAST_NAME,
    BIRTH_DATE,
    VERTICALS,
    REF_BY,
    CONSULT_UNIT,
    ADDRESS,
    SPONSOR,
    REG_LOC,
    TOWN,
    CONSULTANT,
    PATIENT_TYPE,
    DISTRICT,
    DEPARTMENT,
    NATIONALITY,
    COUNTRY,
    STATE,
    MOBILE_NO,
    CONS_AMT,
    CITY,
    ALT_MOBILE_NO,
    DISC_AMT,
    PINCODE,
    AADHAR_NO,
    TOTAL_AMT,
    EMAIL,
    REG_AMT,
    RECD_AMT,
    BAL_AMT,
    REMARKS,
    RECIEPT_MODEL,
    CARD_NO,
    Status, 
    uuid } = req.body;

  const opdpatient = await OpdPatientModel.create({ 
    APP_NO,
    GUARDIAN,
    AGE,
    OP_NO,
    MOTHER_NAME,
    RELIGION,
    FIRST_NAME,
    GENDER,
    BG,
    LAST_NAME,
    BIRTH_DATE,
    VERTICALS,
    REF_BY,
    CONSULT_UNIT,
    ADDRESS,
    SPONSOR,
    REG_LOC,
    TOWN,
    CONSULTANT,
    PATIENT_TYPE,
    DISTRICT,
    DEPARTMENT,
    NATIONALITY,
    COUNTRY,
    STATE,
    MOBILE_NO,
    CONS_AMT,
    CITY,
    ALT_MOBILE_NO,
    DISC_AMT,
    PINCODE,
    AADHAR_NO,
    TOTAL_AMT,
    EMAIL,
    REG_AMT,
    RECD_AMT,
    BAL_AMT,
    REMARKS,
    RECIEPT_MODEL,
    CARD_NO,
    Status,
     uuid });
  res.status(200).json({
    success: true,
    opdpatient,
  });
});

exports.statusOpdPatient = catchAsyncError(async (req, res, next) => {
  const { id } = req.params;
  const isExist = await OpdPatientModel.findOne({ uuid: id });
  if (!isExist) {
    return next(new ErrorHandler("Id not found", 404));
  }
  isExist.Status = "inActive";
  await isExist.save();
  const opdpatient = await OpdPatientModel.find();
  res.status(200).json({
    success: true,
    opdpatient: opdpatient,
  });
});

exports.allOpdPatient = catchAsyncError(async (req, res, next) => {
  const opdpatient = await OpdPatientModel.find();
  res.status(200).json({
    success: true,
    opdpatient,
  });
});

exports.singleOpdPatient = catchAsyncError(async (req, res, next) => {
  const { id } = req.params;
  const isExist = await OpdPatientModel.findOne({ uuid: id });
  if (!isExist) {
    return next(new ErrorHandler("Id not found", 404));
  }

  res.status(200).json({
    success: true,
    opdpatient: isExist,
  });
});

exports.updateOpdPatient = catchAsyncError(async (req, res, next) => {
  const { id } = req.params;

  const { 
    
    APP_NO,
    GUARDIAN,
    AGE,
    OP_NO,
    MOTHER_NAME,
    RELIGION,
    FIRST_NAME,
    GENDER,
    BG,
    LAST_NAME,
    BIRTH_DATE,
    VERTICALS,
    REF_BY,
    CONSULT_UNIT,
    ADDRESS,
    SPONSOR,
    REG_LOC,
    TOWN,
    CONSULTANT,
    PATIENT_TYPE,
    DISTRICT,
    DEPARTMENT,
    NATIONALITY,
    COUNTRY,
    STATE,
    MOBILE_NO,
    CONS_AMT,
    CITY,
    ALT_MOBILE_NO,
    DISC_AMT,
    PINCODE,
    AADHAR_NO,
    TOTAL_AMT,
    EMAIL,
    REG_AMT,
    RECD_AMT,
    BAL_AMT,
    REMARKS,
    RECIEPT_MODEL,
    CARD_NO,
     Status } = req.body;
  const existingOpdPatient = await OpdPatientModel.findOne({ uuid: id });
  if (!existingOpdPatient) {
    return next(new ErrorHandler("Patient Not found", 404));
  }
  // Update the group with the new data
  const updatedOpdPatient = await OpdPatientModel.findByIdAndUpdate(
    existingOpdPatient._id,
    {     APP_NO,
      GUARDIAN,
      AGE,
      OP_NO,
      MOTHER_NAME,
      RELIGION,
      FIRST_NAME,
      GENDER,
      BG,
      LAST_NAME,
      BIRTH_DATE,
      VERTICALS,
      REF_BY,
      CONSULT_UNIT,
      ADDRESS,
      SPONSOR,
      REG_LOC,
      TOWN,
      CONSULTANT,
      PATIENT_TYPE,
      DISTRICT,
      DEPARTMENT,
      NATIONALITY,
      COUNTRY,
      STATE,
      MOBILE_NO,
      CONS_AMT,
      CITY,
      ALT_MOBILE_NO,
      DISC_AMT,
      PINCODE,
      AADHAR_NO,
      TOTAL_AMT,
      EMAIL,
      REG_AMT,
      RECD_AMT,
      BAL_AMT,
      REMARKS,
      RECIEPT_MODEL,
      CARD_NO, Status },
    { new: true, runValidators: true, useFindAndModify: false }
  );

  if (!updatedOpdPatient) {
    return next(new ErrorHandler("Failed to update group", 500));
  }

  res.status(200).json({
    success: true,
    odppatient: updatedOpdPatient,
  });
});
