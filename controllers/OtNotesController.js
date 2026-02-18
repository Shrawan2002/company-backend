const OTNotes = require("../models/OtNotesModel");



exports.createOtNotes = async (req, res) => {
  try {
    const { heading,otnotes, status } = req.body;
    const data = await OTNotes.create({ heading,otnotes, status, createdAt: new Date() });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllOtnotes = async (req, res) => {
  try {
    const data = await OTNotes.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};



exports.updateOtNotes = async (req, res) => {
  try {
    const { id } = req.params;
    const {heading, otnotes,status } = req.body;
    const updatedRecord = await OTNotes.findByIdAndUpdate(id, { heading,otnotes, status });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, otnotes,heading, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelOtnotes = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await OTNotes.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...cancelRecord, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deleteOTNotes = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await OTNotes.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...deleteRecord, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};