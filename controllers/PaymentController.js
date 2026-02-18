const catchAsyncError = require("../middleware/catchAsyncError");
const PaymentModel = require("../models/PaymentModel");
const ErrorHandler = require("../utils/errorhandler");

exports.createPayment = catchAsyncError(async (req, res, next) => {
  const {
    ADM_NO,
    PATIENT_NAME,
    DOCTOR_NAME,
    BED,
    PAYEMENT_MODE,
    PAYMENT_TYPE,
    REC_AMOUNT,
    REMARKS,
    Status,
    uuid,
  } = req.body;
  const payment = await PaymentModel.create({
    ADM_NO,
    PATIENT_NAME,
    DOCTOR_NAME,
    BED,
    PAYEMENT_MODE,
    PAYMENT_TYPE,
    REC_AMOUNT,
    REMARKS,
    Status,
    uuid,
  });
  res.status(200).json({
    success: true,
    payment,
  });
});

exports.statusPayment = catchAsyncError(async (req, res, next) => {
  const { id } = req.params;
  const isExist = await PaymentModel.findOne({ uuid: id });
  if (!isExist) {
    return next(new ErrorHandler("Id not found", 404));
  }
  isExist.Status = "inActive";
  await isExist.save();
  const payment = await PaymentModel.find();
  res.status(200).json({
    success: true,
    payment: payment,
  });
});

exports.allPayment = catchAsyncError(async (req, res, next) => {
  const payment = await PaymentModel.find();
  res.status(200).json({
    success: true,
    payment,
  });
});

exports.singlePayment = catchAsyncError(async (req, res, next) => {
  const { id } = req.params;
  const isExist = await PaymentModel.findOne({ uuid: id });
  if (!isExist) {
    return next(new ErrorHandler("Id not found", 404));
  }

  res.status(200).json({
    success: true,
    payment: isExist,
  });
});

exports.updatePayment = catchAsyncError(async (req, res, next) => {
  const { id } = req.params;

  const {
    ADM_NO,
    PATIENT_NAME,
    DOCTOR_NAME,
    BED,
    PAYEMENT_MODE,
    PAYMENT_TYPE,
    REC_AMOUNT,
    REMARKS,
    Status,
  } = req.body;
  const existingPayment = await PaymentModel.findOne({ uuid: id });
  if (!existingPayment) {
    return next(new ErrorHandler("Payment not found", 404));
  }
  // Update the group with the new data
  const updatedPayment = await PaymentModel.findByIdAndUpdate(
    existingPayment._id,
    {
      ADM_NO,
      PATIENT_NAME,
      DOCTOR_NAME,
      BED,
      PAYEMENT_MODE,
      PAYMENT_TYPE,
      REC_AMOUNT,
      REMARKS,
      Status,
    },
    { new: true, runValidators: true, useFindAndModify: false }
  );

  if (!updatedPayment) {
    return next(new ErrorHandler("Failed to update payment", 500));
  }

  res.status(200).json({
    success: true,
    payment: updatedPayment,
  });
});
