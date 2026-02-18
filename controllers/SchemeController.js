const SchemeModel = require("../models/SchemeModel");
const catchAsyncError = require("../middleware/catchAsyncError");
const imagesModel = require("../models/imagesModel");

exports.createScheme = catchAsyncError(async (req, res) => {
  const {
    PATIENT_NAME,
    AGE,
    GENDER,
    COUNTRY,
    State,
    City,
    ADRESS,
    MOBILE_NO,
    EMAIL_ID,
    AADHAR_NO,
    CHARGE,
    SCHEME_VALID_FROM,
    SCHEME_VALID_TO,
    Status,
    uuid,
  } = req.body;
  const filePath = req.file;
  console.log(filePath);
  const scheme = await SchemeModel.create({
    PATIENT_NAME,
    PATIENT_PHOTO: filePath ? filePath.path : "",
    AGE,
    GENDER,
    COUNTRY,
    STATE: State,
    CITY: City,
    ADRESS,
    MOBILE_NO,
    EMAIL_ID,
    AADHAR_NO,
    CHARGE,
    SCHEME_VALID_FROM,
    SCHEME_VALID_TO,
    Status: Status === "true" ? "Active" : "inActive",
    uuid,
  });

  if (filePath) {
    const image = await imagesModel.create({
      uuid: uuid,
      fieldname: filePath.fieldname,
      originalname: filePath.originalname,
      encoding: filePath.encoding,
      mimetype: filePath.mimetype,
      destination: filePath.destination,
      filename: filePath.filename,
      path: filePath.path,
      size: filePath.size,
    });
  }

  res.status(200).json({
    success: true,
    scheme,
  });
});

exports.allscheme = catchAsyncError(async (req, res, next) => {
  const scheme = await SchemeModel.find();
  res.status(200).json({
    success: true,
    scheme,
  });
});

exports.statusscheme = catchAsyncError(async (req, res, next) => {
  const { id } = req.params;

  const isExist = await SchemeModel.findOne({ uuid: id });
  if (!isExist) {
    return next(new ErrorHandler("Id not found", 404));
  }
  isExist.Status = "inActive";
  await isExist.save();
  const scheme = await SchemeModel.find();
  res.status(200).json({
    success: true,
    scheme,
  });
});

exports.singlescheme = catchAsyncError(async (req, res, next) => {
  const { id } = req.params;
  const isExist = await SchemeModel.findOne({ uuid: id });

  if (!isExist) {
    return next(new ErrorHandler("Id not found", 404));
  }

  res.status(200).json({
    success: true,
    scheme: isExist,
  });
});

exports.updatescheme = catchAsyncError(async (req, res, next) => {
  const { id } = req.params;
  const filePath = req.file;
  const {
    PATIENT_NAME,
    AGE,
    GENDER,
    COUNTRY,
    State,
    City,
    ADRESS,
    MOBILE_NO,
    EMAIL_ID,
    AADHAR_NO,
    image_path,
    CHARGE,
    SCHEME_VALID_FROM,
    SCHEME_VALID_TO,
    Status,
  } = req.body;
  // console.log(req.body)
  const existingscheme = await SchemeModel.findOne({ uuid: id });
  if (!existingscheme) {
    return next(new ErrorHandler("Scheme not found", 404));
  }
  // // Update the group with the new data

  const data = {
    PATIENT_NAME,
    PATIENT_PHOTO: filePath ? filePath.path : image_path,
    AGE,
    GENDER,
    COUNTRY,
    STATE: State,
    CITY: City,
    ADRESS,
    MOBILE_NO,
    EMAIL_ID,
    AADHAR_NO,
    CHARGE,
    SCHEME_VALID_FROM,
    SCHEME_VALID_TO,
    Status: Status === "true" ? "Active" : "inActive",
  };
  const updatedscheme = await SchemeModel.findByIdAndUpdate(
    existingscheme._id,
    data,
    { new: true, runValidators: true, useFindAndModify: false }
  );

  if (!updatedscheme) {
    return next(new ErrorHandler("Failed to update group", 500));
  }

  if (filePath) {
    const image = await imagesModel.create({
      uuid: uuid,
      fieldname: filePath.fieldname,
      originalname: filePath.originalname,
      encoding: filePath.encoding,
      mimetype: filePath.mimetype,
      destination: filePath.destination,
      filename: filePath.filename,
      path: filePath.path,
      size: filePath.size,
    });
  }

  res.status(200).json({
    success: true,
    // lab: updatedscheme,
  });
});
