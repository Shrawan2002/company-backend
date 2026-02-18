const SchemeAllotment = require("../models/SchemeAllotmentModel");


exports.createSchemeAllotment = async (req, res) => {
  try {
    const {
      date,
      patient_name,
      address,
      country,
      state,
      mobile_no,
      aadhar_no,
      scheme_valid_from,
      scheme_name,
      age,
      gender,
      email,
      city,
      charge,
      scheme_valid_to,
      status,
    } = req.body;

    const filePath = req.file;
    const now = new Date();
    const year = now.getFullYear().toString().slice(2);
    const month = (`0${now.getMonth() + 1}`).slice(-2);
    const day = (`0${now.getDate()}`).slice(-2);
    const datePart = `${year}${month}${day}`;

    const latestScheme = await SchemeAllotment.findOne({
      card_no: { $regex: `^${datePart}` },
    })
      .sort({ card_no: -1 })
      .exec();

    let nextSequence = "001";
    if (latestScheme) {
      const lastSequence = latestScheme.card_no.slice(-3);
      nextSequence = (`00${parseInt(lastSequence) + 1}`).slice(-3);
    }
    const card_no = `${datePart}${nextSequence}`;
    const scheme = await SchemeAllotment.create({
      date,
      card_no,
      patient_name,
      image: filePath ? filePath.filename : "",
      age,
      gender,
      state,
      country,
      city,
      address,
      scheme_name,
      mobile_no,
      email,
      aadhar_no,
      charge,
      scheme_valid_from,
      scheme_valid_to,
      status,
    });
    res.status(200).json({
      success: true,
      scheme,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "An error occurred while creating the scheme allotment",
      error: error.message,
    });
  }
};

exports.getAllSchemeAllotment = async (req, res) => {
  try {
    const data = await SchemeAllotment.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updatedSchemeAllotment = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      card_no,
      date,
      patient_name,
      address,
      country,
      state,
      mobile_no,
      aadhar_no,
      scheme_valid_from,
      scheme_name,
      age,
      gender,
      email,
      city,
      charge,
      scheme_valid_to,
      status
    } = req.body;
    const  filePath = req.file;
    console.log(filePath);
    const updatedScheme = await SchemeAllotment.findByIdAndUpdate(
      id,
      {
        card_no,
        date,
        patient_name,
        address,
        country,
        state,
        mobile_no,
        aadhar_no,
        scheme_valid_from,
        scheme_name,
        age,
        gender,
        email,
        city,
        charge,
        scheme_valid_to,
        status: "active",
        ...(filePath && { image: filePath.filename })
      },
      { new: true }
    );
    if (!updatedScheme) {
      return res.status(404).json({ success: false, message: "Scheme not found" });
    }
    res.status(200).json({
      success: true,
      data: updatedScheme
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.cancelSchemeAllotment = async (req, res) => {
  try {
    const { id } = req.params;
    const scheme = await SchemeAllotment.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...scheme.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Scheme Allotment");
  }
};

exports.deleteSchemeAllotment = async (req, res) => {
  try {
    const { id } = req.params;
    const scheme = await SchemeAllotment.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...scheme.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Scheme Allotment");
  }
};

exports.getSchemeAllotmentDropdown = async (req, res) => {
  try {
    const data = await SchemeAllotment.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load Scheme Allotment list");
  }
};
