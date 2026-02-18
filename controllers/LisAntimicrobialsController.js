const Antimicrobials = require("../models/LisAntiMicrobialsModel");

exports.createrantimicrobials = async (req, res) => {
  try {
    const { antimicrobials_name, sequence_no } = req.body;

    const data = await Antimicrobials.create({
      antimicrobials_name,
      sequence_no,
      createdAt: new Date(),
    });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllantimicrobials = async (req, res) => {
  try {
    const data = await Antimicrobials.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getantimicrobialsdropdown = async (req, res) => {
  try {
    const data = await Antimicrobials.find(
      { status: { $ne: "inactive" } },
      "-__v"
    );
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateantimicrobials = async (req, res) => {
  try {
    const { id } = req.params;
    const { antimicrobials_name, sequence_no } = req.body;
    const updatedRecord = await Antimicrobials.findByIdAndUpdate(id, {
      antimicrobials_name,
      sequence_no,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: {
        ...updatedRecord,
        antimicrobials_name,
        sequence_no,
        status: "active",
      },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deleteantimicrobials = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Antimicrobials.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...deleteRecord, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};
